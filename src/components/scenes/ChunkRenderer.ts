import { GameObjects, Scene, Textures } from "phaser"
import { Livestock, Overlay, SoilType } from "../../../enum"
import { fertility, MOISTURE_VIEW_RANGE } from "../../common/Soil"

// Isometric diamond size in pixels for one plot square
export const TILE_W = 32
export const TILE_H = 16

// Squares per chunk side. Small enough that the chunks around a detail view stay under the cell budget at full detail.
const CHUNK = 64

// Most cells (squares, or blocks of squares at reduced detail) ever drawn at once
export const MAX_RENDERED_CELLS = 50_000

// Detail levels: each cell covers level x level squares. Powers of two that divide CHUNK evenly.
const LEVELS = [1, 2, 4, 8, 16, 32, 64]

const SOIL_COLORS: Record<SoilType, number> = {
    [SoilType.Sand]: 0xd8c08a,
    [SoilType.Loam]: 0x5b3b22,
    [SoilType.Clay]: 0xa0583a,
}
// Plantings are shaded by expected yield, from full (dark green) to none (dark red)
const PLANTING_GRADIENT = [0x7f1d1d, 0x6b5a12, 0x1b5e20]
export const PASTURE_COLORS: Record<Livestock, number> = {
    [Livestock.Cow]: 0x9acd32,
    [Livestock.Pigs]: 0xc4a484,
    [Livestock.Chickens]: 0xe6c35c,
}

// Fertility view: poor to good. Moisture view: dry to wet.
const FERTILITY_GRADIENT = [0xd73027, 0xfee08b, 0x1a9850]
const MOISTURE_GRADIENT = [0x8b5a2b, 0x2b6cb0]

// Color at t (0-1) along evenly spaced gradient stops
export const gradientColor = (stops: number[], t: number) => {
    const x = Math.max(0, Math.min(1, t)) * (stops.length - 1)
    const i = Math.min(stops.length - 2, Math.floor(x)), f = x - i
    const a = stops[i], b = stops[i + 1]
    const mix = (shift: number) => Math.round(((a >> shift) & 0xff) * (1 - f) + ((b >> shift) & 0xff) * f)
    return (mix(16) << 16) | (mix(8) << 8) | mix(0)
}

export const OVERLAY_GRADIENTS = { [Overlay.Soil]: PLANTING_GRADIENT, [Overlay.Fertility]: FERTILITY_GRADIENT, [Overlay.Moisture]: MOISTURE_GRADIENT }

// Neighborhood radius averaged into each square's soil color, so soil types blend into each other
const BLEND_RADIUS = 2

// The grid range a camera can see, plus the detail level chosen for it
export interface View { r0: number, r1: number, c0: number, c1: number, level: number }

interface Chunk { image: GameObjects.Image, key: string, level: number }

// Draws the homestead as chunk images in a layer transformed into the isometric view: each chunk image has one pixel
// per cell, and a cell covers level x level squares averaged together. Only chunks the camera can see exist, and the
// level is chosen so they never hold more than MAX_RENDERED_CELLS cells. Plantings and pastures are painted into the
// cells too, so large fields don't add shapes.
export default class ChunkRenderer {
    scene: Scene
    layer: GameObjects.Container // grid space: x is col, y is row, one unit per square
    chunks = new Map<string, Chunk>()
    homestead: Homestead | null = null
    soilColors: Uint32Array // blended soil color per square, row-major
    rows = 0
    cols = 0
    view: View | null = null
    version = 0
    overlay = Overlay.Soil

    // Switching views repaints every chunk
    setOverlay = (overlay: Overlay) => {
        if(overlay === this.overlay) return
        this.overlay = overlay
        this.clear()
    }

    // Whether a square looks different in the current view
    squareChanged = (a: Plot, b: Plot, prev: Homestead) => {
        if(this.overlay === Overlay.Fertility) return a.nitrogen !== b.nitrogen || a.phosphorus !== b.phosphorus || a.potassium !== b.potassium
        if(this.overlay === Overlay.Moisture) return a.moisture !== b.moisture
        return a.cropId !== b.cropId || a.pastureId !== b.pastureId ||
            (!!a.cropId && this.homestead.plantings[a.cropId]?.yieldShare !== prev.plantings[b.cropId]?.yieldShare)
    }

    constructor(scene: Scene, depth: number){
        this.scene = scene
        // Rotating the grid 45° and squashing it vertically turns squares into isometric diamonds TILE_W x TILE_H
        const iso = scene.add.container(0, 0).setDepth(depth).setScale(1, TILE_H / TILE_W)
        this.layer = scene.add.container(0, 0).setRotation(Math.PI / 4).setScale(TILE_W / Math.SQRT2)
        iso.add(this.layer)
    }

    setHomestead = (h: Homestead, prev: Homestead | null) => {
        this.homestead = h
        const resized = !prev || h.plots.length !== this.rows || h.plots[0].length !== this.cols
        if(resized || this.soilTypesChanged(h.plots, prev.plots)){
            this.rows = h.plots.length
            this.cols = h.plots[0].length
            this.blendSoil(h.plots)
            this.clear()
            return
        }
        // Rows that changed identity may hold changed squares; repaint only the chunks whose squares look different
        h.plots.forEach((row, r) => {
            const old = prev.plots[r]
            if(row === old) return
            for(let cc = 0; cc * CHUNK < this.cols; cc++){
                const key = this.chunkKey(Math.floor(r / CHUNK), cc)
                if(!this.chunks.has(key)) continue
                for(let c = cc * CHUNK; c < Math.min(this.cols, (cc + 1) * CHUNK); c++){
                    if(this.squareChanged(row[c], old[c], prev)){
                        this.removeChunk(key)
                        break
                    }
                }
            }
        })
        // Pastures are stocked in place, so a pasture's kind can't change without its squares changing
    }

    soilTypesChanged = (plots: Plot[][], prev: Plot[][]) =>
        plots.some((row, r) => row !== prev[r] && row.some((plot, c) => plot.soilType !== prev[r][c].soilType))

    // Averages soil colors over each square's neighborhood with a summed-area table
    blendSoil = (plots: Plot[][]) => {
        const rows = this.rows, cols = this.cols, stride = cols + 1
        const sums = [new Float64Array((rows + 1) * stride), new Float64Array((rows + 1) * stride), new Float64Array((rows + 1) * stride)]
        for(let r = 0; r < rows; r++){
            for(let c = 0; c < cols; c++){
                const color = SOIL_COLORS[plots[r][c].soilType]
                const rgb = [(color >> 16) & 0xff, (color >> 8) & 0xff, color & 0xff]
                const i = (r + 1) * stride + c + 1
                for(let k = 0; k < 3; k++) sums[k][i] = rgb[k] + sums[k][i - 1] + sums[k][i - stride] - sums[k][i - stride - 1]
            }
        }
        this.soilColors = new Uint32Array(rows * cols)
        for(let r = 0; r < rows; r++){
            const top = Math.max(0, r - BLEND_RADIUS), bottom = Math.min(rows, r + BLEND_RADIUS + 1)
            for(let c = 0; c < cols; c++){
                const left = Math.max(0, c - BLEND_RADIUS), right = Math.min(cols, c + BLEND_RADIUS + 1)
                const count = (bottom - top) * (right - left)
                const avg = sums.map(s => Math.round((s[bottom * stride + right] - s[top * stride + right] - s[bottom * stride + left] + s[top * stride + left]) / count))
                this.soilColors[r * cols + c] = (avg[0] << 16) | (avg[1] << 8) | avg[2]
            }
        }
    }

    // What a square looks like. The soil view shows its planting or pasture if it has one, otherwise its soil; the data
    // views show the soil underneath everything.
    squareColor = (r: number, c: number) => {
        const plot = this.homestead.plots[r][c]
        if(this.overlay === Overlay.Fertility) return gradientColor(FERTILITY_GRADIENT, fertility(plot).score)
        if(this.overlay === Overlay.Moisture)
            return gradientColor(MOISTURE_GRADIENT, (plot.moisture - MOISTURE_VIEW_RANGE.dry) / (MOISTURE_VIEW_RANGE.wet - MOISTURE_VIEW_RANGE.dry))
        if(plot.cropId) return gradientColor(PLANTING_GRADIENT, this.homestead.plantings[plot.cropId]?.yieldShare ?? 1)
        if(plot.pastureId) return PASTURE_COLORS[this.homestead.pastures[plot.pastureId]?.kind] ?? this.soilColors[r * this.cols + c]
        return this.soilColors[r * this.cols + c]
    }

    chunkKey = (cr: number, cc: number) => `${cr},${cc}`

    removeChunk = (key: string) => {
        const chunk = this.chunks.get(key)
        if(!chunk) return
        chunk.image.destroy()
        this.scene.textures.remove(chunk.key)
        this.chunks.delete(key)
    }

    clear = () => {
        [...this.chunks.keys()].forEach(this.removeChunk)
        this.view = null
    }

    // Drops the homestead and everything drawn for it
    reset = () => {
        this.clear()
        this.homestead = null
        this.rows = this.cols = 0
    }

    // Paints one chunk at a detail level into a canvas texture, one pixel per cell
    buildChunk = (cr: number, cc: number, level: number): Chunk => {
        const r0 = cr * CHUNK, c0 = cc * CHUNK
        const squaresDown = Math.min(CHUNK, this.rows - r0), squaresAcross = Math.min(CHUNK, this.cols - c0)
        const height = Math.ceil(squaresDown / level), width = Math.ceil(squaresAcross / level)
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        const pixels = ctx.createImageData(width, height)
        for(let y = 0; y < height; y++){
            for(let x = 0; x < width; x++){
                let red = 0, green = 0, blue = 0, n = 0
                for(let r = r0 + y * level; r < Math.min(r0 + squaresDown, r0 + (y + 1) * level); r++){
                    for(let c = c0 + x * level; c < Math.min(c0 + squaresAcross, c0 + (x + 1) * level); c++){
                        const color = this.squareColor(r, c)
                        red += (color >> 16) & 0xff
                        green += (color >> 8) & 0xff
                        blue += color & 0xff
                        n++
                    }
                }
                const i = (y * width + x) * 4
                pixels.data[i] = red / n
                pixels.data[i + 1] = green / n
                pixels.data[i + 2] = blue / n
                pixels.data[i + 3] = 255
            }
        }
        ctx.putImageData(pixels, 0, 0)
        const key = `chunk-${cr}-${cc}-${level}-${this.version++}`
        this.scene.textures.addCanvas(key, canvas).setFilter(Textures.FilterMode.LINEAR)
        const image = this.scene.add.image(c0, r0, key).setOrigin(0, 0).setScale(level)
        this.layer.add(image)
        return { image, key, level }
    }

    // The grid rows and cols a camera's view covers, clamped to the homestead
    visibleRange = (worldView: { x: number, y: number, width: number, height: number }) => {
        const corners = [
            [worldView.x, worldView.y], [worldView.x + worldView.width, worldView.y],
            [worldView.x, worldView.y + worldView.height], [worldView.x + worldView.width, worldView.y + worldView.height]
        ].map(([x, y]) => ({
            col: (x / (TILE_W / 2) + y / (TILE_H / 2)) / 2,
            row: (y / (TILE_H / 2) - x / (TILE_W / 2)) / 2
        }))
        const clamp = (v: number, max: number) => Math.max(0, Math.min(max - 1, v))
        return {
            r0: clamp(Math.floor(Math.min(...corners.map(p => p.row))), this.rows),
            r1: clamp(Math.ceil(Math.max(...corners.map(p => p.row))), this.rows),
            c0: clamp(Math.floor(Math.min(...corners.map(p => p.col))), this.cols),
            c1: clamp(Math.ceil(Math.max(...corners.map(p => p.col))), this.cols),
        }
    }

    // Shows the chunks a camera can see at a detail level that keeps them under MAX_RENDERED_CELLS, and drops the rest.
    // Returns the view, which changes only when the visible range or level does.
    update = (worldView: { x: number, y: number, width: number, height: number }): View | null => {
        if(!this.homestead) return null
        const range = this.visibleRange(worldView)
        const cr0 = Math.floor(range.r0 / CHUNK), cr1 = Math.floor(range.r1 / CHUNK)
        const cc0 = Math.floor(range.c0 / CHUNK), cc1 = Math.floor(range.c1 / CHUNK)
        const squaresCovered = Math.min(this.rows, (cr1 - cr0 + 1) * CHUNK) * Math.min(this.cols, (cc1 - cc0 + 1) * CHUNK)
        const level = LEVELS.find(l => squaresCovered / (l * l) <= MAX_RENDERED_CELLS) ?? LEVELS[LEVELS.length - 1]

        const wanted = new Set<string>()
        for(let cr = cr0; cr <= cr1; cr++){
            for(let cc = cc0; cc <= cc1; cc++){
                const key = this.chunkKey(cr, cc)
                wanted.add(key)
                const chunk = this.chunks.get(key)
                if(chunk?.level === level) continue
                this.removeChunk(key)
                this.chunks.set(key, this.buildChunk(cr, cc, level))
            }
        }
        this.chunks.forEach((_, key) => { if(!wanted.has(key)) this.removeChunk(key) })

        const view = { ...range, level }
        const v = this.view
        if(!v || v.r0 !== view.r0 || v.r1 !== view.r1 || v.c0 !== view.c0 || v.c1 !== view.c1 || v.level !== view.level) this.view = view
        return this.view
    }
}
