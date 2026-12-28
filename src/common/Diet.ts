import { CropData, Crops, Livestock, LivestockData } from "../../enum"
import { KCAL_PER_PERSON_PER_DAY } from "./Food"
import { cropFootprint, cropPlantCount } from "./Planting"
import { plantingStatus } from "./Season"
import { squareArea } from "./Scale"
import { cropAvailable, growthTime, livestockData, yieldFactor } from "./Regions"
import { pastureYearlyCalories, placementStatus } from "./Livestock"

// Daily needs per person besides energy: adult RDAs from the US Dietary Reference Intakes (the men's values, the
// higher of the two). Vitamin C below ~10 mg/day for months causes scurvy; vitamin A deficiency causes night blindness.
const PROTEIN_G = 56
const VITAMIN_C_MG = 90
const VITAMIN_A_UG = 900
const SCURVY_VITAMIN_C_MG = 10

const DAYS_PER_YEAR = 365

export enum DietRating { Starving = 'Starving', Poor = 'Poor', Fair = 'Fair', Good = 'Good' }

export type DietNutrient = 'calories' | 'protein' | 'vitaminC' | 'vitaminA'

export const NUTRIENT_INFO: Record<DietNutrient, { label: string, unit: string, perPerson: number }> = {
    calories: { label: 'Calories', unit: 'kcal', perPerson: KCAL_PER_PERSON_PER_DAY },
    protein: { label: 'Protein', unit: 'g', perPerson: PROTEIN_G },
    vitaminC: { label: 'Vitamin C', unit: 'mg', perPerson: VITAMIN_C_MG },
    vitaminA: { label: 'Vitamin A', unit: 'µg', perPerson: VITAMIN_A_UG },
}

const NUTRIENTS = Object.keys(NUTRIENT_INFO) as DietNutrient[]

export interface Diet {
    rating: DietRating
    perDay: Record<DietNutrient, number> // family supply per day over the coming year
    coverage: Record<DietNutrient, number> // supply / family need
    problems: string[] // why the rating isn't better, worst first
    shortfalls: DietNutrient[] // nutrients below the family's need
}

// Amount of a nutrient in a given number of kcal of a food with this nutrition per 100 g
const nutrientIn = (n: { kcal: number, protein: number, vitaminC: number, vitaminA: number }, calories: number, nutrient: DietNutrient) => {
    if(!n.kcal) return 0
    return nutrient === 'calories' ? calories : calories * n[nutrient] / n.kcal
}

const nutrientInCalories = (crop: Crops, calories: number, nutrient: DietNutrient) => nutrientIn(CropData[crop].nutrition, calories, nutrient)

// The family's food for the coming year: harvests expected within 12 months, a year of the pastures' animal products,
// and what's in storage, spread per day. Wild foods aren't modeled.
export const assessDiet = (h: Homestead): Diet => {
    const totals = { calories: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    const add = (crop: Crops, calories: number) => NUTRIENTS.forEach(k => totals[k] += nutrientInCalories(crop, calories, k))
    Object.values(h.plantings).forEach(p => {
        if(p.nextHarvestDay - p.growthDays <= DAYS_PER_YEAR) add(p.crop, p.expectedCalories)
    })
    h.storage.food.forEach(f => add(f.type, f.amount))
    const addAnimal = (kind: Livestock, calories: number) =>
        NUTRIENTS.forEach(k => totals[k] += nutrientIn(LivestockData[kind].nutrition, calories, k))
    Object.values(h.pastures).forEach(p => addAnimal(p.kind, pastureYearlyCalories(p)))
    h.storage.products.forEach(p => addAnimal(p.type, p.amount))

    const perDay = {} as Record<DietNutrient, number>
    const coverage = {} as Record<DietNutrient, number>
    NUTRIENTS.forEach(k => {
        perDay[k] = totals[k] / DAYS_PER_YEAR
        coverage[k] = perDay[k] / (NUTRIENT_INFO[k].perPerson * h.family)
    })
    const vitaminCPerPerson = perDay.vitaminC / h.family

    const problems: string[] = []
    let rating = DietRating.Good
    const worsen = (to: DietRating) => {
        const order = [DietRating.Good, DietRating.Fair, DietRating.Poor, DietRating.Starving]
        if(order.indexOf(to) > order.indexOf(rating)) rating = to
    }
    if(coverage.calories < 0.5){ worsen(DietRating.Starving); problems.push('Less than half the calories the family needs: they would starve') }
    else if(coverage.calories < 0.8){ worsen(DietRating.Poor); problems.push('Well short of the calories the family needs') }
    else if(coverage.calories < 1) { worsen(DietRating.Fair); problems.push('Slightly short of the calories the family needs') }
    if(coverage.protein < 0.6){ worsen(DietRating.Poor); problems.push('Too little protein to stay strong through a working year') }
    else if(coverage.protein < 1) { worsen(DietRating.Fair); problems.push('Somewhat low in protein') }
    if(vitaminCPerPerson < SCURVY_VITAMIN_C_MG){ worsen(DietRating.Poor); problems.push('Almost no vitamin C: the family would develop scurvy') }
    else if(coverage.vitaminC < 1) { worsen(DietRating.Fair); problems.push('Low in vitamin C') }
    if(coverage.vitaminA < 0.3){ worsen(DietRating.Poor); problems.push('Very little vitamin A: risk of night blindness') }
    else if(coverage.vitaminA < 1) { worsen(DietRating.Fair); problems.push('Low in vitamin A') }

    return { rating, perDay, coverage, problems, shortfalls: NUTRIENTS.filter(k => coverage[k] < 1) }
}

// How much of a nutrient a crop produces per sq ft at its full base yield, including ground lost to footprints rounding
// up to whole squares
export const nutrientPerSqFt = (crop: Crops, nutrient: DietNutrient) => {
    const data = CropData[crop]
    const area = cropFootprint(crop) ** 2 * squareArea()
    return nutrientInCalories(crop, data.caloriesPerPlant * cropPlantCount(crop) * yieldFactor(crop), nutrient) / area
}

const FOOD_CROPS = Object.values(Crops).filter((v): v is Crops => typeof v === 'number' && CropData[v].nutrition.kcal > 0)

// The crops that would add the most of a nutrient per sq ft, preferring those that can be planted now. Perennials
// that won't bear within a year are left out, since they won't help this year's diet.
export const bestCropsFor = (h: Homestead, nutrient: DietNutrient, count = 3) => {
    const ranked = FOOD_CROPS
        .filter(c => cropAvailable(c) && growthTime(c) <= DAYS_PER_YEAR)
        .sort((a, b) => nutrientPerSqFt(b, nutrient) - nutrientPerSqFt(a, nutrient))
    const now = ranked.filter(c => plantingStatus(c, h).ok)
    const later = ranked.filter(c => !plantingStatus(c, h).ok)
    return [...now.slice(0, count).map(crop => ({ crop, now: true })), ...later.slice(0, Math.max(0, count - now.length)).map(crop => ({ crop, now: false }))]
}

// Livestock whose product supplies a nutrient, richest per kcal first, that can be stocked now
export const livestockFor = (h: Homestead, nutrient: DietNutrient) =>
    (Object.values(Livestock).filter(v => typeof v === 'number') as Livestock[])
        .filter(kind => nutrient === 'calories' || LivestockData[kind].nutrition[nutrient] > 0)
        .filter(kind => placementStatus(kind, h).ok)
        .sort((a, b) => nutrientIn(LivestockData[b].nutrition, 100, nutrient) - nutrientIn(LivestockData[a].nutrition, 100, nutrient))
