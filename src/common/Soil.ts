import { Amendments, SoilType } from "../../enum"
import { squareArea } from "./Scale"
import { regionData } from "./Regions"

// Ordered by particle size so sand and clay are always separated by a band of loam
export const SOIL_GRADIENT = [SoilType.Sand, SoilType.Loam, SoilType.Clay]

// Soil values that differ by region live in Regions.ts with their sources. Nutrient amounts are grams per sq ft;
// squares hold them times squareArea(). 1 lb/acre = 0.0104 g per sq ft. Organic matter is percent by weight in the top
// 6". Starting nitrogen is one season's release from that organic matter (see nitrogenRelease).

// Typical starting values for a soil type in the current region
export const soilBaseline = (type: SoilType) => regionData().soilBaselines[type]

// Good-quality raised-bed loam for the home garden mode
export const raisedBedSoil = () => regionData().raisedBed

// Clay protects organic matter, releasing about 30% less nitrogen at the same level
const CLAY_MINERALIZATION = 0.7

// Grams of N a square's organic matter releases over one season, at the region's rate per 1% organic matter
export const nitrogenRelease = (plot: { soilType: SoilType, organicMatter: number }) =>
    plot.organicMatter * regionData().nitrogenPerOmPercent * 453.592 / 43560 *
    (plot.soilType === SoilType.Clay ? CLAY_MINERALIZATION : 1) * squareArea()

// Share of organic matter a square loses in a year it's cultivated, net of what roots and stubble return. Ground left
// alone holds steady, as natural vegetation's inputs balance decomposition.
export const cultivatedOmLoss = () => regionData().cultivatedOmLoss

// Percentage points of organic matter a year under grass or clover sod adds (estimate). Grass and legume leys were the
// classic way to rebuild worn soil.
export const SOD_OM_GAIN = 0.05

// Share of the nitrogen left unused at the end of a season that leaches out over winter, when soils are wet and nothing
// is growing to take it up
export const winterLeaching = (type: SoilType) => regionData().winterLeaching[type]

// Phosphorus and potassium a sq ft releases every spring from slow mineralization of organic P and weathering of
// minerals; nitrogen comes from organic matter (nitrogenRelease)
export const mineralRelease = (type: SoilType) => regionData().mineralRelease[type]

// Day each year when the soil releases nutrients, winter leaching is applied, and organic matter changes
export const SPRING_RECHARGE = { month: 3, day: 1 }

export const roundTo = (v: number, places: number) => Math.round(v * 10 ** places) / 10 ** places

// A season's uptake for a demanding vegetable crop, used as "good" fertility: roughly 150 lb N, 25 lb P and 200 lb K
// per acre (Knott's Handbook whole-plant totals for crops like potato, cabbage and tomato), in grams per sq ft
const FERTILE = { nitrogen: 150 * 453.592 / 43560, phosphorus: 25 * 453.592 / 43560, potassium: 200 * 453.592 / 43560 }

// How a square's available N, P and K compare with a demanding crop's needs, 0-1. The scarcest nutrient sets the score,
// as it sets yield (Liebig's law of the minimum).
export const fertility = (plot: Plot) => {
    const area = squareArea()
    const ratios = {
        nitrogen: plot.nitrogen / area / FERTILE.nitrogen,
        phosphorus: plot.phosphorus / area / FERTILE.phosphorus,
        potassium: plot.potassium / area / FERTILE.potassium,
    }
    const limiting = (Object.keys(ratios) as (keyof typeof ratios)[]).reduce((a, b) => ratios[b] < ratios[a] ? b : a)
    return { score: Math.min(1, ratios[limiting]), limiting }
}

// Moisture range the moisture view spans from dry to wet, in percent
export const MOISTURE_VIEW_RANGE = { dry: 5, wet: 45 }

const MIN_MOISTURE = 0
const MAX_MOISTURE = 60

// A square's moisture after an amendment. Organic amendments improve soil structure, which helps both drainage and water
// holding, so they move moisture toward the ideal by up to their moisture amount instead of only adding water. Sand and
// clay change the texture itself, so they shift it directly.
export const amendedMoisture = (moisture: number, effect: AmendmentMetaData, ideal: number) => {
    if(effect.organicMatter > 0 && effect.moisture){
        const step = Math.abs(effect.moisture)
        return moisture < ideal ? Math.min(ideal, moisture + step) : Math.max(ideal, moisture - step)
    }
    return Math.min(MAX_MOISTURE, Math.max(MIN_MOISTURE, moisture + effect.moisture))
}

// Organic matter softens a soil-type mismatch: humus helps sand hold water and nutrients and helps clay drain and
// loosen. Each percentage point above the soil type's starting level removes this share of the mismatch penalty, so
// +3 points (a heavily composted bed) removes it entirely (estimate).
const OM_OFFSET_PER_POINT = 1 / 3

// Share of a soil-type mismatch penalty that a square's organic matter cancels, 0-1
export const organicOffset = (plot: Plot) =>
    Math.min(1, Math.max(0, (plot.organicMatter - soilBaseline(plot.soilType).organicMatter) * OM_OFFSET_PER_POINT))

// Applications of clay to sand, or sand to clay, that turn a square into loam: each is ~50 t/acre, and ~250 t/acre
// changes the texture of the plow layer (estimate). Settlers clayed and marled sandy fields and sanded heavy ones.
export const TEXTURE_APPLICATIONS = 5

// Works clay into sand or sand into clay; after TEXTURE_APPLICATIONS the square becomes loam. Anything else is unchanged.
export const amendTexture = (plot: Plot, amendment: Amendments) => {
    const opposite = (amendment === Amendments.Clay && plot.soilType === SoilType.Sand) ||
        (amendment === Amendments.Sand && plot.soilType === SoilType.Clay)
    if(!opposite) return
    plot.textureShift = (plot.textureShift ?? 0) + 1
    if(plot.textureShift >= TEXTURE_APPLICATIONS){
        plot.soilType = SoilType.Loam
        plot.textureShift = 0
    }
}

