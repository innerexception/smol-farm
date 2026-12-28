import { v4 as uuidv4 } from "uuid"
import { AmendmentData, Amendments, CropData, Crops } from "../../enum"
import { plotSize, squareArea } from "./Scale"
import { growthTime } from "./Regions"
import { applyEstimate, computeYield, uptakeTarget, footprintNutrients, forEachSquare, NUTRIENT_KEYS, Nutrients, plantingRequirement, plantingYield } from "./Yield"
import { amendPastures, springPastures } from "./Livestock"
import { amendedMoisture, amendTexture, cultivatedOmLoss, mineralRelease, nitrogenRelease, roundTo, SOD_OM_GAIN, soilBaseline, winterLeaching } from "./Soil"

type Footprint = { row: number, col: number, size: number }
type Square = { row: number, col: number }

// Side length in plot squares of the area one planting occupies
export const cropFootprint = (crop: Crops) =>
    Math.max(1, Math.ceil(CropData[crop].plantSpacingInches / plotSize()))

// Crops spaced closer than one square are planted as a full square's worth
export const cropPlantCount = (crop: Crops) => {
    const spacing = CropData[crop].plantSpacingInches
    return spacing >= plotSize() ? 1 : Math.max(1, Math.floor(plotSize() ** 2 / spacing ** 2))
}

// Footprint of a crop centered on the given square
export const footprintAt = (crop: Crops, row: number, col: number): Footprint => {
    const size = cropFootprint(crop)
    const offset = Math.floor((size - 1) / 2)
    return { row: row - offset, col: col - offset, size }
}

// Footprints tiling a dragged area: the first is centered on the start square, and another is added along each axis
// each time the end square reaches the next footprint's center
export const areaFootprints = (crop: Crops, start: Square, end: Square): Footprint[] => {
    const first = footprintAt(crop, start.row, start.col)
    const size = first.size
    const rowStep = Math.sign(end.row - start.row) * size, colStep = Math.sign(end.col - start.col) * size
    const rows = 1 + Math.floor(Math.abs(end.row - start.row) / size)
    const cols = 1 + Math.floor(Math.abs(end.col - start.col) / size)
    const footprints: Footprint[] = []
    for(let i = 0; i < rows; i++){
        for(let j = 0; j < cols; j++) footprints.push({ row: first.row + i * rowStep, col: first.col + j * colStep, size })
    }
    return footprints
}

export const footprintFree = (plots: Plot[][], f: Footprint) => {
    for(let r = f.row; r < f.row + f.size; r++){
        for(let c = f.col; c < f.col + f.size; c++){
            const plot = plots[r]?.[c]
            if(!plot || plot.cropId || plot.pastureId) return false
        }
    }
    return true
}

export const canPlant = (plots: Plot[][], crop: Crops, row: number, col: number) =>
    footprintFree(plots, footprintAt(crop, row, col))

// A shallow copy of the homestead whose plot rows can be made mutable on demand. Rows that are never touched keep
// their identity, which MapScene relies on to skip redrawing unchanged soil.
// Plantings are copied too unless copyPlantings is false, for callers that only read them.
export const editableHomestead = (homestead: Homestead, copyPlantings = true) => {
    const plantings = copyPlantings ? { ...homestead.plantings } : homestead.plantings
    const work: Homestead = { ...homestead, plots: homestead.plots.slice(), plantings }
    const copied = new Set<number>()
    const touch = (f: Footprint) => {
        for(let r = f.row; r < f.row + f.size; r++){
            if(copied.has(r)) continue
            work.plots[r] = work.plots[r].map(plot => ({ ...plot }))
            copied.add(r)
        }
    }
    return { work, touch }
}

// Takes up to `wanted` of each nutrient from a footprint's (already copied) squares, in proportion to what each holds
const takeNutrients = (plots: Plot[][], f: Footprint, wanted: Nutrients): Nutrients => {
    const available = footprintNutrients(plots, f)
    const drawn = {} as Nutrients
    NUTRIENT_KEYS.forEach(k => drawn[k] = Math.max(0, Math.min(wanted[k], available[k])))
    forEachSquare(f, (r, c) => {
        const plot = plots[r][c]
        NUTRIENT_KEYS.forEach(k => {
            if(available[k] > 0) plot[k] = roundTo(Math.max(0, plot[k] - drawn[k] * Math.max(0, plot[k]) / available[k]), 3)
        })
    })
    return drawn
}

// Plants a crop on a free footprint of a homestead from editableHomestead, after touch(f). The planting immediately
// takes what it can of its season's nutrient requirement from its squares.
const plantInPlace = (work: Homestead, crop: Crops, f: Footprint, fieldId: string) => {
    const id = uuidv4()
    const drawn = takeNutrients(work.plots, f, uptakeTarget(crop))
    forEachSquare(f, (r, c) => {
        work.plots[r][c].cropId = id
        work.plots[r][c].cultivated = true
    })
    work.plantings[id] = {
        id,
        crop,
        row: f.row,
        col: f.col,
        size: f.size,
        plantCount: cropPlantCount(crop),
        growthDays: 0,
        nextHarvestDay: growthTime(crop),
        nitrogenSupplied: drawn.nitrogen,
        phosphorusSupplied: drawn.phosphorus,
        potassiumSupplied: drawn.potassium,
        expectedCalories: 0,
        yieldShare: 0,
        fieldId
    }
    applyEstimate(work.plantings[id], computeYield(work, crop, f, drawn))
}

// Plants every free footprint in a dragged area, skipping blocked ones, as one labelled field. A single square plants
// one centered footprint.
export const plantArea = (homestead: Homestead, crop: Crops, start: Square, end: Square): Homestead => {
    const { work, touch } = editableHomestead(homestead)
    const fieldId = uuidv4()
    const planted = areaFootprints(crop, start, end).filter(f => {
        if(!footprintFree(work.plots, f)) return false
        touch(f)
        plantInPlace(work, crop, f, fieldId)
        return true
    })
    if(!planted.length) return homestead
    const top = Math.min(...planted.map(f => f.row)), left = Math.min(...planted.map(f => f.col))
    const bottom = Math.max(...planted.map(f => f.row + f.size)), right = Math.max(...planted.map(f => f.col + f.size))
    work.fields = {
        ...homestead.fields,
        [fieldId]: { id: fieldId, crop, centerRow: (top + bottom) / 2, centerCol: (left + right) / 2, rows: bottom - top, cols: right - left, plantings: planted.length }
    }
    return work
}

export const plantCrop = (homestead: Homestead, crop: Crops, row: number, col: number): Homestead =>
    plantArea(homestead, crop, { row, col }, { row, col })

// One application of an amendment to every square of a planting in a homestead from editableHomestead, after which
// the planting takes what more it can toward its unmet nutrient requirement. Returns the updated planting with its
// expected yield recalculated, without storing it in work.plantings.
const amendInPlace = (work: Homestead, touch: (f: Footprint) => void, planting: CropInstance, amendment: Amendments): CropInstance => {
    const effect = AmendmentData[amendment], area = squareArea()
    touch(planting)
    forEachSquare(planting, (r, c) => {
        const plot = work.plots[r][c]
        plot.nitrogen = roundTo(Math.max(0, plot.nitrogen + effect.nitrogen * area), 3)
        plot.phosphorus = roundTo(Math.max(0, plot.phosphorus + effect.phosphorus * area), 3)
        plot.potassium = roundTo(Math.max(0, plot.potassium + effect.potassium * area), 3)
        plot.ph = roundTo(plot.ph + effect.ph, 1)
        plot.moisture = amendedMoisture(plot.moisture, effect, soilBaseline(CropData[planting.crop].soilType).moisture)
        plot.organicMatter = roundTo(plot.organicMatter + effect.organicMatter, 3)
        amendTexture(plot, amendment)
    })

    const target = uptakeTarget(planting.crop)
    const drawn = takeNutrients(work.plots, planting, {
        nitrogen: target.nitrogen - planting.nitrogenSupplied,
        phosphorus: target.phosphorus - planting.phosphorusSupplied,
        potassium: target.potassium - planting.potassiumSupplied
    })
    const updated: CropInstance = {
        ...planting,
        nitrogenSupplied: planting.nitrogenSupplied + drawn.nitrogen,
        phosphorusSupplied: planting.phosphorusSupplied + drawn.phosphorus,
        potassiumSupplied: planting.potassiumSupplied + drawn.potassium
    }
    applyEstimate(updated, plantingYield(work, updated))
    return updated
}

export const isMature = (p: CropInstance) => p.growthDays >= p.nextHarvestDay

const DAYS_PER_YEAR = 365

// A harvested planting's footprint and what it yielded
export interface Harvest {
    row: number
    col: number
    size: number
    crop: Crops
    calories: number
}

// Harvests every mature planting into food storage (as kcal). Annuals are removed, leaving their squares unplanted
// with whatever nutrients remain. Perennials stay, bear again in a year, and draw that year's nutrients from their
// squares now, so their next yield reflects the soil they've already depleted.
export const harvestMature = (homestead: Homestead): { homestead: Homestead, harvests: Harvest[] } => {
    const mature = Object.values(homestead.plantings).filter(isMature)
    if(!mature.length) return { homestead, harvests: [] }
    const { work, touch } = editableHomestead(homestead)
    const food = homestead.storage.food.map(entry => ({ ...entry }))
    work.fields = { ...homestead.fields }
    mature.forEach(p => {
        if(p.expectedCalories > 0){
            const entry = food.find(f => f.type === p.crop)
            if(entry) entry.amount += p.expectedCalories
            else food.push({ type: p.crop, amount: p.expectedCalories })
        }
        touch(p)
        if(CropData[p.crop].perennial){
            const drawn = takeNutrients(work.plots, p, uptakeTarget(p.crop))
            const next: CropInstance = {
                ...p,
                nextHarvestDay: p.nextHarvestDay + DAYS_PER_YEAR,
                nitrogenSupplied: drawn.nitrogen,
                phosphorusSupplied: drawn.phosphorus,
                potassiumSupplied: drawn.potassium
            }
            applyEstimate(next, plantingYield(work, next))
            work.plantings[p.id] = next
        }
        else {
            forEachSquare(p, (r, c) => work.plots[r][c].cropId = '')
            delete work.plantings[p.id]
            // The field's label goes once its last planting is harvested
            const field = work.fields[p.fieldId]
            if(field && field.plantings > 1) work.fields[p.fieldId] = { ...field, plantings: field.plantings - 1 }
            else delete work.fields[p.fieldId]
        }
    })
    return {
        homestead: { ...work, storage: { ...homestead.storage, food } },
        harvests: mature.map(p => ({ row: p.row, col: p.col, size: p.size, crop: p.crop, calories: p.expectedCalories }))
    }
}

// Crops whose sod builds organic matter while it stands
const SOD_CROPS = new Set([Crops.Hay, Crops.Timothy, Crops.Clover])

// The start of a new growing season. In each square, part of last season's unused nitrogen has leached away over
// winter, organic matter releases this season's nitrogen, and minerals release a little phosphorus and potassium.
// Squares cultivated last year then lose organic matter and sod gains it, which sets next spring's nitrogen.
// Plantings still in the ground (overwintering crops, perennials) then draw toward their unmet needs.
export const springRecharge = (homestead: Homestead): Homestead => {
    const { work, touch } = editableHomestead(homestead)
    touch({ row: 0, col: 0, size: work.plots.length })
    work.plots.forEach(row => row.forEach(plot => {
        const minerals = mineralRelease(plot.soilType), area = squareArea()
        plot.nitrogen = roundTo(plot.nitrogen * (1 - winterLeaching(plot.soilType)) + nitrogenRelease(plot), 3)
        plot.phosphorus = roundTo(plot.phosphorus + minerals.phosphorus * area, 3)
        plot.potassium = roundTo(plot.potassium + minerals.potassium * area, 3)
        // Grazed pasture is sod too
        const sod = plot.pastureId || (plot.cropId && SOD_CROPS.has(work.plantings[plot.cropId]?.crop))
        if(plot.cultivated) plot.organicMatter = roundTo(plot.organicMatter * (1 - cultivatedOmLoss()), 3)
        if(sod) plot.organicMatter = roundTo(plot.organicMatter + SOD_OM_GAIN, 3)
        // Plantings still standing aren't recultivated, so only new plantings mark a square again
        plot.cultivated = false
    }))
    Object.values(work.plantings).forEach(p => {
        const target = uptakeTarget(p.crop)
        const drawn = takeNutrients(work.plots, p, {
            nitrogen: target.nitrogen - p.nitrogenSupplied,
            phosphorus: target.phosphorus - p.phosphorusSupplied,
            potassium: target.potassium - p.potassiumSupplied
        })
        const next: CropInstance = {
            ...p,
            nitrogenSupplied: p.nitrogenSupplied + drawn.nitrogen,
            phosphorusSupplied: p.phosphorusSupplied + drawn.phosphorus,
            potassiumSupplied: p.potassiumSupplied + drawn.potassium
        }
        applyEstimate(next, plantingYield(work, next))
        work.plantings[p.id] = next
    })
    springPastures(work)
    return work
}

// Ids of every planting in the same field (planting drag) as the planting on a square
export const fieldPlantingsAt = (homestead: Homestead, row: number, col: number): string[] => {
    const planting = homestead.plantings[homestead.plots[row]?.[col]?.cropId]
    if(!planting) return []
    return Object.values(homestead.plantings).filter(p => p.fieldId === planting.fieldId).map(p => p.id)
}

// One application of an amendment to each of the given plantings
export const amendPlantings = (homestead: Homestead, plantingIds: string[], amendment: Amendments): Homestead => {
    const ids = plantingIds.filter(id => homestead.plantings[id])
    if(!ids.length) return homestead
    const { work, touch } = editableHomestead(homestead)
    ids.forEach(id => work.plantings[id] = amendInPlace(work, touch, work.plantings[id], amendment))
    return work
}

// One application to the whole field or pasture on a square
export const amendAt = (homestead: Homestead, amendment: Amendments, row: number, col: number): Homestead => {
    const pastureId = homestead.plots[row]?.[col]?.pastureId
    if(pastureId) return amendPastures(homestead, [pastureId], amendment)
    return amendPlantings(homestead, fieldPlantingsAt(homestead, row, col), amendment)
}

// Total expected calories of some plantings before and after one application of an amendment to all of them
export const fieldAmendmentEffect = (homestead: Homestead, ids: string[], amendment: Amendments) => {
    const total = (h: Homestead) => ids.reduce((sum, id) => sum + (h.plantings[id]?.expectedCalories ?? 0), 0)
    return { before: total(homestead), after: total(amendPlantings(homestead, ids, amendment)) }
}

// Expected calories before and after one application of an amendment to a planting
export const amendmentEffect = (homestead: Homestead, plantingId: string, amendment: Amendments) => {
    const planting = homestead.plantings[plantingId]
    const { work, touch } = editableHomestead(homestead, false)
    return { before: planting.expectedCalories, after: amendInPlace(work, touch, planting, amendment).expectedCalories }
}
