import { GameObjects, Scene } from "phaser"
import { CropData, Crops, Livestock, ZoomLevel } from "../../../enum"
import { onAdvanceDay, onAmendAt, onPlacePasture, onClearSelection, onHoverPlot, onPlantArea, onSetAreaSelection, onSetScene, onSetZoomLevel } from "../../common/Thunks"
import { useStore } from "../../common/store"
import { DAY_MS } from "../../common/Time"
import { plantingStatus } from "../../common/Season"
import { occupiedSquares, pastureForage, placementStatus, rectBetween, stocking } from "../../common/Livestock"
import { squareArea } from "../../common/Scale"
import { amendmentEffect, areaFootprints, canPlant, fieldPlantingsAt, footprintAt, footprintFree, Harvest } from "../../common/Planting"
import ChunkRenderer, { PASTURE_COLORS, TILE_H, TILE_W, View } from "./ChunkRenderer"
import { isCompanion } from "../../common/Yield"

const FENCE_COLOR = 0x5c4326
const PLANTING_OUTLINE_COLOR = 0x1e4a1b
const GRID_COLOR = 0x000000
const PREVIEW_VALID_COLOR = 0x55ff55
const PREVIEW_INVALID_COLOR = 0xff5555
// Plantings an amendment would help, and plantings for which it's the crop's optimal fertilizer
const HELPED_COLOR = 0xffff55
const OPTIMAL_COLOR = 0xffaa00
// Plantings that are companions of the crop selected for planting
const COMPANION_COLOR = 0x55ffff

const SOIL_DEPTH = 0
const GRID_DEPTH = 1
const PLANTING_DEPTH = 2
const HIGHLIGHT_DEPTH = 3
const LABEL_DEPTH = 3.5
const HOVER_DEPTH = 4

// Crop name labels on fields: at most this many, largest fields first, and only where the field is wide enough on screen
const MAX_LABELS = 300
const LABEL_STYLE = { fontSize: '12px', color: '#ffffff', stroke: '#000000', strokeThickness: 3 }
const FLASH_DEPTH = 5

const HARVEST_FLASH_COLOR = 0xfff3b0
const HARVEST_FLASH_MS = 250

// Camera zoom in the detail view. The overview zooms to fit the whole homestead.
const DETAIL_ZOOM = 1

// Pointer travel in pixels below which a press counts as a click rather than a drag
const CLICK_TOLERANCE = 5

// Squares sampled to estimate forage while previewing a pasture
const PREVIEW_FORAGE_SAMPLES = 500

// Above this many footprints, an area preview outlines the whole area instead of each footprint
const MAX_PREVIEW_FOOTPRINTS = 2500

// Most outline and highlight shapes drawn at once; beyond this the map relies on the chunk images alone
const MAX_SHAPES = 5000

export default class MapScene extends Scene {

    chunkRenderer: ChunkRenderer
    view: View | null = null
    // World point to center on when the next zoom change comes from the mouse wheel
    zoomFocus: { x: number, y: number } | null = null
    gridGraphics: GameObjects.Graphics
    outlineGraphics: GameObjects.Graphics
    labels: GameObjects.Text[] = []
    highlightGraphics: GameObjects.Graphics
    hoverGraphics: GameObjects.Graphics
    pointerWorld: { x: number, y: number } | null = null
    // Squares where a drag to plant or amend an area started and last was, while one is in progress
    dragStart: { row: number, col: number } | null = null
    dragEnd: { row: number, col: number } | null = null

    constructor(config){
        super(config)
        onSetScene(this)
    }

    create = () =>
    {
        this.chunkRenderer = new ChunkRenderer(this, SOIL_DEPTH)
        this.gridGraphics = this.add.graphics().setDepth(GRID_DEPTH)
        this.outlineGraphics = this.add.graphics().setDepth(PLANTING_DEPTH)
        this.highlightGraphics = this.add.graphics().setDepth(HIGHLIGHT_DEPTH)
        this.hoverGraphics = this.add.graphics().setDepth(HOVER_DEPTH)
        // The homestead appears once a game mode is chosen
        if(useStore.getState().homestead) this.onHomestead(useStore.getState().homestead, null)

        const unsubscribe = useStore.subscribe((state, prev) => {
            if(!state.homestead){
                if(prev.homestead) this.clearMap()
                return
            }
            if(state.homestead !== prev.homestead) this.onHomestead(state.homestead, prev.homestead)
            if(state.homestead !== prev.homestead || state.selectedCrop !== prev.selectedCrop || state.selectedAmendment !== prev.selectedAmendment || state.selectedLivestock !== prev.selectedLivestock) this.updateHover()
            if(state.homestead !== prev.homestead || state.hoveredAmendment !== prev.hoveredAmendment || state.selectedAmendment !== prev.selectedAmendment || state.hoveredCrop !== prev.hoveredCrop) this.drawHighlights()
            if(state.zoomLevel !== prev.zoomLevel) this.applyZoom(state.zoomLevel)
            if(state.overlay !== prev.overlay) this.chunkRenderer.setOverlay(state.overlay)
            if(state.harvestEvent && state.harvestEvent !== prev.harvestEvent) this.flashHarvests(state.harvestEvent.harvests)
        })
        this.events.once('shutdown', unsubscribe)

        // Scene time stops when the browser tab is hidden, so days don't pile up in the background
        this.time.addEvent({ delay: DAY_MS, loop: true, callback: () => {
            if(useStore.getState().playing) onAdvanceDay()
        }})

        this.input.mouse.disableContextMenu()
        // With a crop or amendment selected, left-dragging marks an area to plant or amend; a click is a one-square
        // area. Otherwise left-dragging pans, and right- or middle-dragging always pans.
        this.input.on('pointerdown', (pointer) => {
            const { hoveredPlot, selectedCrop, selectedLivestock } = useStore.getState()
            if(pointer.leftButtonDown() && (selectedCrop !== null || selectedLivestock !== null) && hoveredPlot){
                this.dragStart = this.dragEnd = hoveredPlot
                this.updateHover()
            }
        })
        this.input.on('pointermove', (pointer) => {
            if(pointer.isDown && !this.dragStart){
                const cam = this.cameras.main
                cam.scrollX -= (pointer.x - pointer.prevPosition.x) / cam.zoom
                cam.scrollY -= (pointer.y - pointer.prevPosition.y) / cam.zoom
            }
            this.pointerWorld = { x: pointer.worldX, y: pointer.worldY }
            this.updateHover()
        })
        this.input.on('pointerup', this.onPointerUp)
        this.input.on('pointerupoutside', this.onPointerUp)
        this.input.keyboard.on('keydown-ESC', onClearSelection)
        this.input.on('gameout', () => {
            this.pointerWorld = null
            this.updateHover()
        })
        // Scrolling in zooms to detail around the pointer, scrolling out returns to the overview
        this.input.on('wheel', (pointer, gameObjects, dx, dy) => {
            if(dy < 0) this.zoomFocus = { x: pointer.worldX, y: pointer.worldY }
            onSetZoomLevel(dy < 0 ? ZoomLevel.Detail : ZoomLevel.Overview)
        })
    }

    // Hands a changed homestead to the renderer; a new one (or a new size) also refits the camera
    onHomestead = (h:Homestead, prev:Homestead | null) => {
        const resized = !prev || prev.plots.length !== h.plots.length || prev.plots[0].length !== h.plots[0].length
        this.chunkRenderer.setOverlay(useStore.getState().overlay)
        this.chunkRenderer.setHomestead(h, prev)
        if(resized) this.applyZoom(useStore.getState().zoomLevel)
        this.refreshOverlays()
    }

    // Each frame, the renderer shows the chunks the camera can see; overlays follow when the view changes
    update = () => {
        const view = this.chunkRenderer.update(this.cameras.main.worldView)
        if(view !== this.view){
            this.view = view
            this.refreshOverlays()
        }
    }

    // Starting over removes the homestead: clear everything drawn for it
    clearMap = () => {
        this.chunkRenderer.reset()
        this.view = null
        ;[this.gridGraphics, this.outlineGraphics, this.highlightGraphics, this.hoverGraphics].forEach(g => g.clear())
        this.labels.forEach(l => l.setVisible(false))
        this.dragStart = this.dragEnd = null
    }

    refreshOverlays = () => {
        this.drawGrid()
        this.drawOutlines()
        this.drawHighlights()
        this.drawLabels()
    }

    // One crop name per field (planting drag) in view, kept the same size on screen at any zoom. A field gets a label
    // only if its diamond is wider on screen than the name.
    drawLabels = () => {
        const zoom = this.cameras.main.zoom
        const fields = Object.values(useStore.getState().homestead?.fields ?? {})
        const shown = fields
            .filter(f => this.intersectsView({ row: f.centerRow - f.rows / 2, col: f.centerCol - f.cols / 2, rows: f.rows, cols: f.cols }))
            .sort((a, b) => b.rows * b.cols - a.rows * a.cols)
            .slice(0, MAX_LABELS)
        let used = 0
        shown.forEach(g => {
            const name = CropData[g.crop].name
            const label = this.labels[used] ?? this.add.text(0, 0, '', LABEL_STYLE).setOrigin(0.5).setDepth(LABEL_DEPTH)
            this.labels[used] = label
            label.setText(name).setScale(1 / zoom)
            const fieldWidth = (g.rows + g.cols) * TILE_W / 2 * zoom
            if(fieldWidth < label.width) return
            const { x, y } = this.toIso(g.centerRow, g.centerCol)
            label.setPosition(x, y).setVisible(true)
            used++
        })
        for(let i = used; i < this.labels.length; i++) this.labels[i].setVisible(false)
    }

    intersectsView = (r:{ row:number, col:number, rows:number, cols:number }) => {
        const v = this.view
        return !!v && r.row <= v.r1 && r.row + r.rows - 1 >= v.r0 && r.col <= v.c1 && r.col + r.cols - 1 >= v.c0
    }

    // Grid lines for the visible squares, only in the detail view at full detail
    drawGrid = () => {
        const g = this.gridGraphics
        g.clear()
        const v = this.view
        if(!v || v.level !== 1 || useStore.getState().zoomLevel !== ZoomLevel.Detail) return
        g.lineStyle(1, GRID_COLOR, 0.15)
        for(let c = v.c0; c <= v.c1 + 1; c++){
            const a = this.toIso(v.r0, c), b = this.toIso(v.r1 + 1, c)
            g.lineBetween(a.x, a.y, b.x, b.y)
        }
        for(let r = v.r0; r <= v.r1 + 1; r++){
            const a = this.toIso(r, v.c0), b = this.toIso(r, v.c1 + 1)
            g.lineBetween(a.x, a.y, b.x, b.y)
        }
    }

    // Pasture fences, plus planting outlines at full detail, for what's in view. Fills come from the chunk images.
    drawOutlines = () => {
        const g = this.outlineGraphics
        g.clear()
        const h = useStore.getState().homestead
        if(!h || !this.view) return
        let shapes = 0
        Object.values(h.pastures).forEach(p => {
            if(shapes >= MAX_SHAPES || !this.intersectsView(p)) return
            this.traceRect(g, p.row, p.col, p.rows, p.cols)
            g.lineStyle(2, FENCE_COLOR, 1)
            g.strokePath()
            shapes++
        })
        if(this.view.level !== 1) return
        Object.values(h.plantings).forEach(p => {
            if(shapes >= MAX_SHAPES || !this.intersectsView({ row: p.row, col: p.col, rows: p.size, cols: p.size })) return
            this.traceBlock(g, p.row, p.col, p.size)
            g.lineStyle(1, PLANTING_OUTLINE_COLOR, 1)
            g.strokePath()
            shapes++
        })
    }

    onPointerUp = (pointer) => {
        const isClick = pointer.getDistance() < CLICK_TOLERANCE
        if(this.dragStart){
            const { selectedCrop, selectedLivestock } = useStore.getState()
            if(selectedCrop !== null) onPlantArea(this.dragStart, this.dragEnd)
            else if(selectedLivestock !== null) onPlacePasture(this.dragStart, this.dragEnd)
            this.dragStart = this.dragEnd = null
            onSetAreaSelection(null)
            this.updateHover()
            return
        }
        if(isClick && pointer.rightButtonReleased()) onClearSelection()
        const { hoveredPlot, selectedAmendment } = useStore.getState()
        if(isClick && pointer.leftButtonReleased() && hoveredPlot && selectedAmendment !== null) onAmendAt(hoveredPlot.row, hoveredPlot.col)
    }

    // Top corner of the isometric diamond for a plot square
    toIso = (row:number, col:number) => ({
        x: (col - row) * TILE_W / 2,
        y: (col + row) * TILE_H / 2
    })

    // Inverse of toIso: the plot square containing a world point, or null if outside the grid
    fromIso = (x:number, y:number) => {
        const plots = useStore.getState().homestead?.plots
        const col = Math.floor((x / (TILE_W / 2) + y / (TILE_H / 2)) / 2)
        const row = Math.floor((y / (TILE_H / 2) - x / (TILE_W / 2)) / 2)
        return plots?.[row]?.[col] ? { row, col } : null
    }

    // Traces the diamond covering a size x size block of squares starting at row, col
    traceBlock = (g:GameObjects.Graphics, row:number, col:number, size:number) => this.traceRect(g, row, col, size, size)

    // Traces the diamond covering a rows x cols block of squares starting at row, col
    traceRect = (g:GameObjects.Graphics, row:number, col:number, rows:number, cols:number) => {
        const top = this.toIso(row, col)
        const right = this.toIso(row, col + cols)
        const bottom = this.toIso(row + rows, col + cols)
        const left = this.toIso(row + rows, col)
        g.beginPath()
        g.moveTo(top.x, top.y)
        g.lineTo(right.x, right.y)
        g.lineTo(bottom.x, bottom.y)
        g.lineTo(left.x, left.y)
        g.closePath()
    }

    updateHover = () => {
        const hovered = this.pointerWorld ? this.fromIso(this.pointerWorld.x, this.pointerWorld.y) : null
        onHoverPlot(hovered)
        const g = this.hoverGraphics
        g.clear()
        if(!hovered) return

        const { homestead, selectedCrop, selectedAmendment, selectedLivestock } = useStore.getState()

        if(selectedLivestock !== null){
            this.drawPasturePreview(g, homestead, selectedLivestock, hovered)
            return
        }

        // With an amendment selected, outline the whole field or pasture a click would amend
        if(selectedAmendment !== null){
            const pasture = homestead.pastures[homestead.plots[hovered.row][hovered.col].pastureId]
            const field = fieldPlantingsAt(homestead, hovered.row, hovered.col).slice(0, MAX_SHAPES)
            g.lineStyle(pasture || field.length ? 3 : 1, 0xffffff, 0.9)
            if(pasture){
                this.traceRect(g, pasture.row, pasture.col, pasture.rows, pasture.cols)
                g.strokePath()
            }
            field.forEach(id => {
                const p = homestead.plantings[id]
                this.traceBlock(g, p.row, p.col, p.size)
                g.strokePath()
            })
            if(!pasture && !field.length){
                this.traceBlock(g, hovered.row, hovered.col, 1)
                g.strokePath()
            }
            return
        }

        if(selectedCrop !== null && this.dragStart){
            this.drawAreaPreview(g, homestead, selectedCrop)
            return
        }

        if(selectedCrop === null){
            this.traceBlock(g, hovered.row, hovered.col, 1)
            g.lineStyle(2, 0xffffff, 0.9)
            g.strokePath()
            return
        }

        const f = footprintAt(selectedCrop, hovered.row, hovered.col)
        const plantable = plantingStatus(selectedCrop, homestead).ok && canPlant(homestead.plots, selectedCrop, hovered.row, hovered.col)
        const color = plantable ? PREVIEW_VALID_COLOR : PREVIEW_INVALID_COLOR
        this.traceBlock(g, f.row, f.col, f.size)
        g.fillStyle(color, 0.35)
        g.fillPath()
        g.lineStyle(2, color, 0.9)
        g.strokePath()
    }

    // Previews every footprint in the dragged area, green where it can be planted and red where it's blocked
    drawAreaPreview = (g:GameObjects.Graphics, homestead:Homestead, crop:Crops) => {
        const hovered = useStore.getState().hoveredPlot
        if(hovered) this.dragEnd = hovered
        const footprints = areaFootprints(crop, this.dragStart, this.dragEnd)
        // Out of season, nothing in the area can be planted
        const inSeason = plantingStatus(crop, homestead).ok
        const free = new Set(inSeason ? footprints.filter(f => footprintFree(homestead.plots, f)) : [])
        onSetAreaSelection({ start: this.dragStart, end: this.dragEnd, count: free.size, skipped: footprints.length - free.size })

        if(footprints.length <= MAX_PREVIEW_FOOTPRINTS){
            footprints.forEach(f => {
                const color = free.has(f) ? PREVIEW_VALID_COLOR : PREVIEW_INVALID_COLOR
                this.traceBlock(g, f.row, f.col, f.size)
                g.fillStyle(color, 0.35)
                g.fillPath()
                g.lineStyle(1, color, 0.9)
                g.strokePath()
            })
            return
        }
        const rows = footprints.map(f => f.row), cols = footprints.map(f => f.col), size = footprints[0].size
        const top = Math.min(...rows), left = Math.min(...cols)
        g.beginPath()
        const corners = [[top, left], [top, Math.max(...cols) + size], [Math.max(...rows) + size, Math.max(...cols) + size], [Math.max(...rows) + size, left]]
            .map(([r, c]) => this.toIso(r, c))
        g.moveTo(corners[0].x, corners[0].y)
        corners.slice(1).forEach(p => g.lineTo(p.x, p.y))
        g.closePath()
        g.fillStyle(PREVIEW_VALID_COLOR, 0.25)
        g.fillPath()
        g.lineStyle(2, PREVIEW_VALID_COLOR, 0.9)
        g.strokePath()
    }

    // Flashes each harvested footprint twice
    flashHarvests = (harvests:Harvest[]) => {
        const g = this.add.graphics().setDepth(FLASH_DEPTH)
        harvests.filter(h => this.intersectsView({ row: h.row, col: h.col, rows: h.size, cols: h.size })).slice(0, MAX_SHAPES).forEach(h => {
            this.traceBlock(g, h.row, h.col, h.size)
            g.fillStyle(HARVEST_FLASH_COLOR, 0.9)
            g.fillPath()
        })
        this.tweens.add({ targets: g, alpha: 0, duration: HARVEST_FLASH_MS, yoyo: true, repeat: 1, onComplete: () => g.destroy() })
    }

    // Previews a pasture over the dragged rectangle (or the hovered square before dragging): green if it can be stocked
    drawPasturePreview = (g:GameObjects.Graphics, homestead:Homestead, kind:Livestock, hovered:{ row:number, col:number }) => {
        if(this.dragStart) this.dragEnd = hovered
        const r = rectBetween(this.dragStart ?? hovered, this.dragEnd ?? hovered)
        const occupied = occupiedSquares(homestead.plots, r)
        // A coarse forage sample keeps the preview quick while dragging
        const { animals } = stocking(kind, r.rows * r.cols * squareArea(), pastureForage(homestead.plots, r, PREVIEW_FORAGE_SAMPLES))
        const ok = placementStatus(kind, homestead).ok && !occupied && animals > 0
        if(this.dragStart) onSetAreaSelection({ start: this.dragStart, end: this.dragEnd, count: animals, skipped: occupied })
        this.traceRect(g, r.row, r.col, r.rows, r.cols)
        g.fillStyle(ok ? PASTURE_COLORS[kind] : PREVIEW_INVALID_COLOR, 0.4)
        g.fillPath()
        g.lineStyle(2, ok ? PREVIEW_VALID_COLOR : PREVIEW_INVALID_COLOR, 0.9)
        g.strokePath()
    }

    // Marks plantings in view that are companions of the crop hovered in the crop list
    drawCompanions = (homestead:Homestead, crop:Crops) => {
        const g = this.highlightGraphics
        let shapes = 0
        Object.values(homestead.plantings).forEach(p => {
            if(shapes >= MAX_SHAPES || !isCompanion(crop, p.crop) || !this.intersectsView({ row: p.row, col: p.col, rows: p.size, cols: p.size })) return
            this.traceBlock(g, p.row, p.col, p.size)
            g.fillStyle(COMPANION_COLOR, 0.3)
            g.fillPath()
            g.lineStyle(2, COMPANION_COLOR, 1)
            g.strokePath()
            shapes++
        })
    }

    // Marks plantings in view that the hovered (or else selected) amendment would help
    drawHighlights = () => {
        const g = this.highlightGraphics
        g.clear()
        const { homestead, hoveredAmendment, selectedAmendment, hoveredCrop } = useStore.getState()
        const amendment = hoveredAmendment ?? selectedAmendment
        if(homestead && amendment === null && hoveredCrop !== null) return this.drawCompanions(homestead, hoveredCrop)
        if(!homestead || amendment === null) return
        let shapes = 0
        Object.values(homestead.plantings).forEach(p => {
            if(shapes >= MAX_SHAPES || !this.intersectsView({ row: p.row, col: p.col, rows: p.size, cols: p.size })) return
            const optimal = CropData[p.crop].optimalFertilizer === amendment
            const { before, after } = amendmentEffect(homestead, p.id, amendment)
            if(!optimal && after <= before) return
            const color = optimal ? OPTIMAL_COLOR : HELPED_COLOR
            this.traceBlock(g, p.row, p.col, p.size)
            g.fillStyle(color, optimal ? 0.45 : 0.25)
            g.fillPath()
            g.lineStyle(optimal ? 3 : 2, color, 1)
            g.strokePath()
            shapes++
        })
    }

    fitCamera = (plots:Plot[][]) => {
        const rows = plots.length, cols = plots[0]?.length ?? 0
        const width = (rows + cols) * TILE_W / 2
        const height = (rows + cols) * TILE_H / 2
        const cam = this.cameras.main
        cam.setZoom(0.9 * Math.min(cam.width / width, cam.height / height))
        cam.centerOn((cols - rows) * TILE_W / 4, height / 2)
    }

    applyZoom = (level:ZoomLevel) => {
        if(level === ZoomLevel.Overview) this.fitCamera(useStore.getState().homestead.plots)
        else {
            const cam = this.cameras.main
            cam.setZoom(DETAIL_ZOOM)
            if(this.zoomFocus) cam.centerOn(this.zoomFocus.x, this.zoomFocus.y)
        }
        this.zoomFocus = null
        this.refreshOverlays()
    }
}
