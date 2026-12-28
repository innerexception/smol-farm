import { v4 as uuidv4 } from "uuid"
import { AmendmentData, Amendments, CropData, Crops, Livestock, LivestockData } from "../../enum"
import { editableHomestead } from "./Planting"
import { computeYield, footprintNutrients, NUTRIENT_KEYS, Nutrients, plantingRequirement } from "./Yield"
import { amendedMoisture, amendTexture, roundTo, soilBaseline } from "./Soil"
import { squareArea } from "./Scale"
import { livestockData } from "./Regions"
import { MS_PER_DAY, toUTC } from "./Time"

type Square = { row: number, col: number }
type Rect = { row: number, col: number, rows: number, cols: number }

// The pasture grass whose growth sets forage quality
const FORAGE_CROP = Crops.Hay

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const rectBetween = (start: Square, end: Square): Rect => ({
    row: Math.min(start.row, end.row),
    col: Math.min(start.col, end.col),
    rows: Math.abs(end.row - start.row) + 1,
    cols: Math.abs(end.col - start.col) + 1
})

const forEachInRect = (r: Rect, fn: (row: number, col: number) => void) => {
    for(let i = r.row; i < r.row + r.rows; i++){
        for(let j = r.col; j < r.col + r.cols; j++) fn(i, j)
    }
}

// Squares in the rectangle that are off the grid, planted or already pasture
export const occupiedSquares = (plots: Plot[][], r: Rect) => {
    let occupied = 0
    forEachInRect(r, (i, j) => {
        const plot = plots[i]?.[j]
        if(!plot || plot.cropId || plot.pastureId) occupied++
    })
    return occupied
}

// Lowest forage used when sizing a chicken run, so bare ground still holds a few hens
const MIN_RUN_FORAGE = 0.1

// Sq ft each animal needs. Hens need sqFtPerAnimal on excellent forage and proportionally more on poorer ground, which
// they'd otherwise scratch bare (estimate).
export const spacePerAnimal = (kind: Livestock, forage: number) =>
    livestockData(kind).sqFtPerAnimal / (kind === Livestock.Chickens ? Math.max(MIN_RUN_FORAGE, forage) : 1)

// How many animals a pasture of this many sq ft and this forage holds, and what share of their grazing it covers.
// A cow pasture smaller than a cow needs still keeps one cow, at a reduced share.
export const stocking = (kind: Livestock, sqFt: number, forage: number) => {
    const per = spacePerAnimal(kind, forage)
    const animals = kind === Livestock.Cow ? Math.max(1, Math.floor(sqFt / per)) : Math.floor(sqFt / per)
    return { animals, grazingShare: animals ? Math.min(1, sqFt / (animals * per)) : 0 }
}

export interface PlacementStatus { ok: boolean, reason?: string, short?: string }

// Livestock follow the seasons: a pasture can only be stocked in its spring window
export const placementStatus = (kind: Livestock, h: Homestead): PlacementStatus => {
    const data = livestockData(kind)
    if(h.month >= data.placementMonthEarliest && h.month <= data.placementMonthLatest) return { ok: true }
    const window = `${MONTH_NAMES[data.placementMonthEarliest - 1]}–${MONTH_NAMES[data.placementMonthLatest - 1]}`
    return { ok: false, reason: `${data.name} are stocked in spring (${window})`, short: `stock ${window}` }
}

// Above this many squares, forage is estimated from an evenly spaced sample of them
const MAX_FORAGE_SAMPLES = 20_000

// How well a pasture's grass grows, 0-1: the average over its squares of what hay would yield there given its soil
export const pastureForage = (plots: Plot[][], r: Rect, maxSamples = MAX_FORAGE_SAMPLES) => {
    const required = plantingRequirement(FORAGE_CROP)
    const view = { plots, plantings: {} } as Homestead
    const stride = Math.max(1, Math.ceil(Math.sqrt(r.rows * r.cols / maxSamples)))
    let sum = 0, squares = 0
    forEachInRect(r, (i, j) => {
        if((i - r.row) % stride || (j - r.col) % stride) return
        const f = { row: i, col: j, size: 1 }
        const available = footprintNutrients(plots, f)
        const supplied = {} as Nutrients
        NUTRIENT_KEYS.forEach(k => supplied[k] = Math.min(required[k], available[k]))
        const y = computeYield(view, FORAGE_CROP, f, supplied)
        sum += y.soil * y.moisture * y.ph * y.nutrients[y.limitingNutrient]
        squares++
    })
    return squares ? sum / squares : 0
}

// A pasture's yearly output in kcal at its current stocking and forage
export const pastureYearlyCalories = (p: Pasture) => {
    const data = livestockData(p.kind)
    const forageFactor = 1 - data.forageDependence * (1 - p.forage)
    return p.animals * p.grazingShare * forageFactor * data.productKgPerAnimal * data.nutrition.kcal * 10
}

// Stocks a pasture over the rectangle between two squares, if it's in season and every square is free
export const placePasture = (homestead: Homestead, kind: Livestock, start: Square, end: Square): Homestead => {
    const r = rectBetween(start, end)
    const forage = pastureForage(homestead.plots, r)
    const { animals, grazingShare } = stocking(kind, r.rows * r.cols * squareArea(), forage)
    if(!placementStatus(kind, homestead).ok || !animals || occupiedSquares(homestead.plots, r)) return homestead
    const { work, touch } = editableHomestead(homestead)
    touch({ row: r.row, col: 0, size: r.rows })
    const id = uuidv4()
    forEachInRect(r, (i, j) => work.plots[i][j].pastureId = id)
    work.pastures = {
        ...homestead.pastures,
        [id]: { id, kind, ...r, animals, grazingShare, forage, accrued: 0, daysProducing: 0 }
    }
    return work
}

const windowDays = (data: LivestockMetaData, year: number) =>
    (toUTC({ year, ...data.productionEnd }) - toUTC({ year, ...data.productionStart })) / MS_PER_DAY + 1

// One day of animal products. Dairy and eggs go to storage daily through their season; pork builds up and is stored
// at the slaughter on the last day of its season.
export const produceOneDay = (h: Homestead): Homestead => {
    const pastures = Object.values(h.pastures)
    if(!pastures.length) return h
    const today = toUTC(h)
    const products = h.storage.products.map(p => ({ ...p }))
    const store = (kind: Livestock, calories: number) => {
        const entry = products.find(p => p.type === kind)
        if(entry) entry.amount += calories
        else products.push({ type: kind, amount: calories })
    }
    const nextPastures: Record<string, Pasture> = {}
    pastures.forEach(p => {
        const data = livestockData(p.kind)
        const start = toUTC({ year: h.year, ...data.productionStart }), end = toUTC({ year: h.year, ...data.productionEnd })
        if(today < start || today > end){ nextPastures[p.id] = p; return }
        const daily = Math.round(pastureYearlyCalories(p) / windowDays(data, h.year))
        const next = { ...p, daysProducing: p.daysProducing + 1 }
        if(!data.slaughter) store(p.kind, daily)
        else {
            next.accrued += daily
            if(today === end){ store(p.kind, next.accrued); next.accrued = 0 }
        }
        nextPastures[p.id] = next
    })
    return { ...h, pastures: nextPastures, storage: { ...h.storage, products: products.filter(p => p.amount > 0) } }
}

// Spring on a homestead from editableHomestead whose rows are all touched: each pasture's squares get the manure its
// animals dropped last season, then its forage is reassessed and its season counter reset
export const springPastures = (work: Homestead) => {
    Object.values(work.pastures).forEach(p => {
        const data = livestockData(p.kind)
        const season = Math.min(1, p.daysProducing / windowDays(data, work.year - 1))
        const squares = p.rows * p.cols
        const scale = p.animals * p.grazingShare * season / squares
        const m = data.manurePerAnimal
        forEachInRect(p, (i, j) => {
            const plot = work.plots[i][j]
            plot.nitrogen = roundTo(plot.nitrogen + m.nitrogen * scale, 3)
            plot.phosphorus = roundTo(plot.phosphorus + m.phosphorus * scale, 3)
            plot.potassium = roundTo(plot.potassium + m.potassium * scale, 3)
            // Tons of organic matter spread over the pasture; 10 t over an acre (43,560 sq ft) is 1 percentage point
            plot.organicMatter = roundTo(plot.organicMatter + m.organicMatterTons * p.animals * p.grazingShare * season * 4356 / (squares * squareArea()), 3)
        })
    })
    const pastures: Record<string, Pasture> = {}
    Object.values(work.pastures).forEach(p => pastures[p.id] = { ...restock(p, pastureForage(work.plots, p)), daysProducing: 0 })
    work.pastures = pastures
}

// A pasture with new forage, restocked to what that forage supports (only chicken runs change size)
const restock = (p: Pasture, forage: number): Pasture => ({ ...p, forage, ...stocking(p.kind, p.rows * p.cols * squareArea(), forage) })

// One application of an amendment over every square of the given pastures, after which their forage is reassessed
export const amendPastures = (homestead: Homestead, ids: string[], amendment: Amendments): Homestead => {
    if(!ids.length) return homestead
    const effect = AmendmentData[amendment], area = squareArea()
    const { work, touch } = editableHomestead(homestead)
    const pastures = { ...homestead.pastures }
    ids.forEach(id => {
        const p = pastures[id]
        touch({ row: p.row, col: 0, size: p.rows })
        forEachInRect(p, (i, j) => {
            const plot = work.plots[i][j]
            plot.nitrogen = roundTo(Math.max(0, plot.nitrogen + effect.nitrogen * area), 3)
            plot.phosphorus = roundTo(Math.max(0, plot.phosphorus + effect.phosphorus * area), 3)
            plot.potassium = roundTo(Math.max(0, plot.potassium + effect.potassium * area), 3)
            plot.ph = roundTo(plot.ph + effect.ph, 1)
            plot.moisture = amendedMoisture(plot.moisture, effect, soilBaseline(CropData[FORAGE_CROP].soilType).moisture)
            plot.organicMatter = roundTo(plot.organicMatter + effect.organicMatter, 3)
            amendTexture(plot, amendment)
        })
        pastures[id] = restock(p, pastureForage(work.plots, p))
    })
    work.pastures = pastures
    return work
}
