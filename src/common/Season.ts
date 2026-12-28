import { CropData, Crops } from "../../enum"
import { formatShortDate, MS_PER_DAY, toUTC } from "./Time"
import { cropAvailable, growthTime, plantingMonths, regionData } from "./Regions"

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Meteorological seasons
export const seasonName = (month: number) =>
    month >= 3 && month <= 5 ? 'Spring' : month >= 6 && month <= 8 ? 'Summer' : month >= 9 && month <= 11 ? 'Fall' : 'Winter'

// Months as runs, starting after a gap so windows that wrap the new year read naturally, e.g. [9,10,11,12,1] -> "Sep–Jan"
// and [2,3,4,8,9] -> "Feb–Apr, Aug–Sep"
export const formatMonths = (months: number[]) => {
    const set = new Set(months)
    if(set.size === 12) return 'any month'
    const start = [...set].sort((a, b) => a - b).find(m => !set.has(m === 1 ? 12 : m - 1))
    const ordered = Array.from({ length: 12 }, (_, i) => (start - 1 + i) % 12 + 1).filter(m => set.has(m))
    const runs: number[][] = []
    ordered.forEach(m => {
        const run = runs[runs.length - 1]
        if(run && (run[run.length - 1] % 12) + 1 === m) run.push(m)
        else runs.push([m])
    })
    return runs.map(r => r.length === 1 ? MONTH_NAMES[r[0] - 1] : `${MONTH_NAMES[r[0] - 1]}–${MONTH_NAMES[r[r.length - 1] - 1]}`).join(', ')
}

// When ok, harvest is the UTC timestamp of the expected first harvest; otherwise reason explains why not, and short
// is a few words for the crop list
export interface PlantingStatus {
    ok: boolean
    harvest?: number
    reason?: string
    short?: string
}

// The next occurrence of a month and day on or after a date
const nextDate = (from: number, md: { month: number, day: number }) => {
    const year = new Date(from).getUTCFullYear()
    const sameYear = toUTC({ year, ...md })
    return sameYear >= from ? sameYear : toUTC({ year: year + 1, ...md })
}

// Whether a crop can be planted on the homestead's current date in its region: it must grow there, the month must be
// one of its planting months, it must mature before the frost that kills it (unless it overwinters), and where summers
// are hot a cool-season crop must mature before the heat sets in
export const plantingStatus = (crop: Crops, h: Homestead): PlantingStatus => {
    const data = CropData[crop], region = regionData()
    if(!cropAvailable(crop)) return { ok: false, reason: `Not grown in the ${region.name}`, short: 'not grown here' }

    const months = plantingMonths(crop)
    if(!months.includes(h.month)) return { ok: false, reason: `Planted ${formatMonths(months)}`, short: `plant ${formatMonths(months)}` }

    const today = toUTC(h)
    const harvest = today + growthTime(crop) * MS_PER_DAY
    const frost = region.killingFrost[data.frostTolerance]
    if(frost){
        const frostDate = toUTC({ year: h.year, month: frost.month, day: frost.day })
        if(harvest > frostDate) return {
            ok: false,
            reason: `Too late: would mature ${formatShortDate(harvest)}, after the ${frost.label} (~${formatShortDate(frostDate)})`,
            short: 'too late to mature'
        }
    }
    if(region.heatStart && data.coolSeason && !data.perennial){
        const heat = nextDate(today, region.heatStart)
        if(harvest > heat) return {
            ok: false,
            reason: `Too late: a cool-season crop that would mature ${formatShortDate(harvest)}, after summer heat sets in (~${formatShortDate(heat)})`,
            short: 'too late before summer heat'
        }
    }
    return { ok: true, harvest }
}
