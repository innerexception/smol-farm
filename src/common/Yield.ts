import { CropData, Crops, SoilType } from "../../enum"
import { cropPlantCount, footprintAt } from "./Planting"
import { organicOffset, soilBaseline, SOIL_GRADIENT } from "./Soil"
import { yieldFactor } from "./Regions"

// Yield multiplier by how many steps apart the plot's soil and the crop's preferred soil are on SOIL_GRADIENT
const SOIL_MATCH_FACTORS = [1, 0.75, 0.5]

// Moisture within this many points of the crop's ideal has no penalty; beyond it the penalty grows over MOISTURE_FALLOFF points
const MOISTURE_TOLERANCE = 5
const MOISTURE_FALLOFF = 30
const MIN_MOISTURE_FACTOR = 0.5

// Each nutrient's factor scales linearly from this (none supplied) up to 1 (requirement met). The scarcest nutrient
// sets the yield (Liebig's law of the minimum).
const MIN_NUTRIENT_FACTOR = 0.3

// "Full yield" is a good farm's yield, not a ceiling. On richer ground a crop takes up more than its requirement and
// yields more, with diminishing returns: up to LUXURY_UPTAKE x the requirement lifts it to MAX_NUTRIENT_FACTOR, about
// what excellent growers reach over good ones (Oregon Tilth organic yields: ~20 vs ~15 t/acre for cabbage and onions).
export const LUXURY_UPTAKE = 1.5
export const MAX_NUTRIENT_FACTOR = 1.33

// Yield lost per pH unit outside the crop's optimal range (estimate), down to a floor
const PH_PENALTY_PER_UNIT = 0.35
const MIN_PH_FACTOR = 0.4

const COMPANION_BONUS = 0.1
const MAX_COMPANION_BONUS = 0.3

export interface Nutrients {
    nitrogen: number
    phosphorus: number
    potassium: number
}

export const NUTRIENT_KEYS: (keyof Nutrients)[] = ['nitrogen', 'phosphorus', 'potassium']

export interface YieldEstimate {
    calories: number // expected kcal at harvest
    baseCalories: number // kcal with perfect conditions
    soil: number
    moisture: number
    ph: number
    nutrients: Record<keyof Nutrients, number> // factor per nutrient
    limitingNutrient: keyof Nutrients
    companionBonus: number
    companions: Crops[]
    required: Nutrients // grams the planting needs over the season
    supplied: Nutrients // grams it gets from its squares
    avgMoisture: number // across its squares, percent
    idealMoisture: number
    avgPh: number
    avgOrganicMatter: number
    soilType: SoilType // what most of its squares are
}

type Footprint = { row: number, col: number, size: number }

export const plantingRequirement = (crop: Crops): Nutrients => {
    const data = CropData[crop], count = cropPlantCount(crop)
    // A crop held to a smaller harvest here takes up proportionally less
    const scale = yieldFactor(crop)
    return {
        nitrogen: data.nitrogenRequired * count * scale,
        phosphorus: data.phosphorusRequired * count * scale,
        potassium: data.potassiumRequired * count * scale
    }
}

export const forEachSquare = (f: Footprint, fn: (r: number, c: number) => void) => {
    for(let r = f.row; r < f.row + f.size; r++){
        for(let c = f.col; c < f.col + f.size; c++) fn(r, c)
    }
}

// The most a planting takes up when the soil has plenty: its requirement times LUXURY_UPTAKE
export const uptakeTarget = (crop: Crops): Nutrients => {
    const required = plantingRequirement(crop)
    return { nitrogen: required.nitrogen * LUXURY_UPTAKE, phosphorus: required.phosphorus * LUXURY_UPTAKE, potassium: required.potassium * LUXURY_UPTAKE }
}

// Nutrients available across a footprint's squares
export const footprintNutrients = (plots: Plot[][], f: Footprint): Nutrients => {
    const total = { nitrogen: 0, phosphorus: 0, potassium: 0 }
    forEachSquare(f, (r, c) => NUTRIENT_KEYS.forEach(k => total[k] += Math.max(0, plots[r][c][k])))
    return total
}

export const isCompanion = (a: Crops, b: Crops) =>
    CropData[a].companionCrops.includes(b) || CropData[b].companionCrops.includes(a)

// Distinct companion crops planted in the ring of squares around a footprint
const neighboringCompanions = (homestead: Homestead, crop: Crops, f: Footprint) => {
    const found = new Set<Crops>()
    for(let r = f.row - 1; r <= f.row + f.size; r++){
        for(let c = f.col - 1; c <= f.col + f.size; c++){
            const inside = r >= f.row && r < f.row + f.size && c >= f.col && c < f.col + f.size
            const cropId = homestead.plots[r]?.[c]?.cropId
            if(inside || !cropId) continue
            const neighbor = homestead.plantings[cropId]?.crop
            if(neighbor !== undefined && isCompanion(crop, neighbor)) found.add(neighbor)
        }
    }
    return [...found]
}

// Yield for a crop on a footprint (assumed on the grid) given the nutrients it receives
export const computeYield = (homestead: Homestead, crop: Crops, f: Footprint, supplied: Nutrients): YieldEstimate => {
    const data = CropData[crop]

    let soilSum = 0, moistureSum = 0, phSum = 0, omSum = 0, squares = 0
    const typeCounts = new Map<SoilType, number>()
    const preferredIndex = SOIL_GRADIENT.indexOf(data.soilType)
    forEachSquare(f, (r, c) => {
        const plot = homestead.plots[r][c]
        const match = SOIL_MATCH_FACTORS[Math.abs(SOIL_GRADIENT.indexOf(plot.soilType) - preferredIndex)]
        soilSum += 1 - (1 - match) * (1 - organicOffset(plot))
        omSum += plot.organicMatter
        typeCounts.set(plot.soilType, (typeCounts.get(plot.soilType) ?? 0) + 1)
        moistureSum += plot.moisture
        phSum += plot.ph
        squares++
    })

    const soil = soilSum / squares

    // A crop's ideal moisture is the typical moisture of its preferred soil
    const moistureDiff = Math.abs(moistureSum / squares - soilBaseline(data.soilType).moisture)
    const moisture = Math.max(MIN_MOISTURE_FACTOR, 1 - Math.max(0, moistureDiff - MOISTURE_TOLERANCE) / MOISTURE_FALLOFF)

    const avgPh = phSum / squares
    const phDistance = Math.max(0, data.phMin - avgPh, avgPh - data.phMax)
    const ph = Math.max(MIN_PH_FACTOR, 1 - phDistance * PH_PENALTY_PER_UNIT)

    const required = plantingRequirement(crop)
    const nutrients = {} as Record<keyof Nutrients, number>
    NUTRIENT_KEYS.forEach(k => {
        const ratio = required[k] > 0 ? Math.min(LUXURY_UPTAKE, supplied[k] / required[k]) : LUXURY_UPTAKE
        nutrients[k] = ratio <= 1
            ? MIN_NUTRIENT_FACTOR + (1 - MIN_NUTRIENT_FACTOR) * ratio
            : 1 + (MAX_NUTRIENT_FACTOR - 1) * (ratio - 1) / (LUXURY_UPTAKE - 1)
    })
    const limitingNutrient = NUTRIENT_KEYS.reduce((a, b) => nutrients[b] < nutrients[a] ? b : a)

    const companions = neighboringCompanions(homestead, crop, f)
    const companionBonus = Math.min(MAX_COMPANION_BONUS, companions.length * COMPANION_BONUS)

    const baseCalories = data.caloriesPerPlant * cropPlantCount(crop) * yieldFactor(crop)
    return {
        calories: Math.round(baseCalories * soil * moisture * ph * nutrients[limitingNutrient] * (1 + companionBonus)),
        baseCalories,
        soil,
        moisture,
        ph,
        nutrients,
        limitingNutrient,
        companionBonus,
        companions,
        required,
        supplied,
        avgMoisture: moistureSum / squares,
        idealMoisture: soilBaseline(data.soilType).moisture,
        avgPh,
        avgOrganicMatter: omSum / squares,
        soilType: [...typeCounts.entries()].reduce((a, b) => b[1] > a[1] ? b : a)[0]
    }
}

// Expected yield as a share of full yield. Uses the yield factors directly, so non-food crops (0 kcal) get one too.
// Companions can lift it past full yield, up to 1.3.
export const yieldShare = (e: YieldEstimate) =>
    e.soil * e.moisture * e.ph * e.nutrients[e.limitingNutrient] * (1 + e.companionBonus)

// Sets a planting's expected calories and yield share from an estimate
export const applyEstimate = (p: CropInstance, e: YieldEstimate): CropInstance => {
    p.expectedCalories = e.calories
    p.yieldShare = yieldShare(e)
    return p
}

// Preview for an unplanted footprint centered on row, col: the crop would take what it needs from what's there
export const estimateYield = (homestead: Homestead, crop: Crops, row: number, col: number): YieldEstimate => {
    const f = footprintAt(crop, row, col)
    const required = plantingRequirement(crop)
    const available = footprintNutrients(homestead.plots, f)
    const supplied = {} as Nutrients
    NUTRIENT_KEYS.forEach(k => supplied[k] = Math.min(required[k] * LUXURY_UPTAKE, available[k]))
    return computeYield(homestead, crop, f, supplied)
}

export const plantingYield = (homestead: Homestead, planting: CropInstance): YieldEstimate =>
    computeYield(homestead, planting.crop, planting, {
        nitrogen: planting.nitrogenSupplied,
        phosphorus: planting.phosphorusSupplied,
        potassium: planting.potassiumSupplied
    })
