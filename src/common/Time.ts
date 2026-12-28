import { Harvest, harvestMature, springRecharge } from "./Planting"
import { SPRING_RECHARGE } from "./Soil"
import { eatOneDay } from "./Food"
import { produceOneDay } from "./Livestock"

// Real milliseconds per game day while time is running
export const DAY_MS = 1000

export const MS_PER_DAY = 86_400_000

export const toUTC = (h: { year: number, month: number, day: number }) => Date.UTC(h.year, h.month - 1, h.day)

// Days since the epoch, for measuring how many days apart two homestead states are
export const dayNumber = (h: Homestead) => Math.round(toUTC(h) / MS_PER_DAY)

export const formatDate = (h: Homestead) =>
    new Date(toUTC(h)).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

// e.g. "Oct 10", for a UTC timestamp
export const formatShortDate = (utc: number) =>
    new Date(utc).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

// Moves the calendar forward a day at a time, growing every planting, recharging the soil each spring, harvesting each
// planting on the day it matures, collecting animal products, and feeding the family from storage
export const advanceDaysWithHarvests = (h: Homestead, days: number): { homestead: Homestead, harvests: Harvest[] } => {
    const harvests: Harvest[] = []
    for(let i = 0; i < days; i++){
        const date = new Date(toUTC(h) + MS_PER_DAY)
        const plantings: Record<string, CropInstance> = {}
        Object.values(h.plantings).forEach(p => plantings[p.id] = { ...p, growthDays: p.growthDays + 1 })
        let next: Homestead = { ...h, year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(), plantings }
        if(next.month === SPRING_RECHARGE.month && next.day === SPRING_RECHARGE.day) next = springRecharge(next)
        const result = harvestMature(next)
        h = eatOneDay(produceOneDay(result.homestead))
        harvests.push(...result.harvests)
    }
    return { homestead: h, harvests }
}

export const advanceDays = (h: Homestead, days: number): Homestead => advanceDaysWithHarvests(h, days).homestead
