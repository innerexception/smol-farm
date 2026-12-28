import { pastureYearlyCalories } from "./Livestock"

// Daily energy need per family member. The Dietary Guidelines for Americans 2020-2025 (Appendix 2) estimate about
// 3,000 kcal/day for active men and 2,400 for active women; 1830s farm work was heavier than today's "active" level,
// so 3,000 per person is a conservative estimate for a working homestead family.
export const KCAL_PER_PERSON_PER_DAY = 3000

const DAYS_PER_YEAR = 365

export const storedCalories = (h: Homestead) =>
    h.storage.food.reduce((sum, f) => sum + f.amount, 0) + h.storage.products.reduce((sum, p) => sum + p.amount, 0)

// One day's meals: the family's need is eaten from every stored food, crop or animal, in proportion to how much of it
// there is, so the diet's mix holds as stores shrink. When stores run short, the family eats what's left.
export const eatOneDay = (h: Homestead): Homestead => {
    const stored = storedCalories(h)
    if(stored <= 0) return h
    const keep = 1 - Math.min(1, h.family * KCAL_PER_PERSON_PER_DAY / stored)
    const eat = <T extends { amount: number }>(entries: T[]) =>
        entries.map(e => ({ ...e, amount: Math.round(e.amount * keep) })).filter(e => e.amount > 0)
    return { ...h, storage: { ...h.storage, food: eat(h.storage.food), products: eat(h.storage.products) } }
}

export interface FoodOutlook {
    needPerDay: number // kcal/day for the whole family
    expectedPerDay: number // stored food plus harvests and animal products expected within the next year, spread over the year as kcal/day
    laterCalories: number // expected kcal from plantings that first bear more than a year from now
    storedCalories: number // kcal harvested into storage
    storedPerDay: number // the part of expectedPerDay already in storage
    storedDays: number // days the stored food would feed the family
}

// How much of the family's food for the coming year storage and the current plantings and pastures are expected to provide
export const foodOutlook = (h: Homestead): FoodOutlook => {
    let withinYear = 0, later = 0
    Object.values(h.plantings).forEach(p => {
        const daysToHarvest = p.nextHarvestDay - p.growthDays
        if(daysToHarvest <= DAYS_PER_YEAR) withinYear += p.expectedCalories
        else later += p.expectedCalories
    })
    // Pastures keep producing at their current rate
    Object.values(h.pastures).forEach(p => withinYear += pastureYearlyCalories(p))
    const needPerDay = h.family * KCAL_PER_PERSON_PER_DAY
    const stored = storedCalories(h)
    return {
        needPerDay,
        storedCalories: stored,
        storedPerDay: stored / DAYS_PER_YEAR,
        storedDays: stored / needPerDay,
        expectedPerDay: (stored + withinYear) / DAYS_PER_YEAR,
        laterCalories: later
    }
}
