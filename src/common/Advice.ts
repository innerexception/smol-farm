import { AmendmentData, Amendments, CropData, Crops, SoilType } from "../../enum"
import { cropAvailable } from "./Regions"
import { TEXTURE_APPLICATIONS } from "./Soil"
import { MAX_NUTRIENT_FACTOR, NUTRIENT_KEYS, YieldEstimate } from "./Yield"

const ALL_AMENDMENTS = Object.values(Amendments).filter((v): v is Amendments => typeof v === 'number')

const NUTRIENT_NAMES = { nitrogen: 'nitrogen', phosphorus: 'phosphorus', potassium: 'potassium' }

// Below this a factor is worth a suggestion
const SHORTFALL = 0.95

// The amendments that change a soil property most in one direction, best first
const strongest = (key: 'nitrogen' | 'phosphorus' | 'potassium' | 'ph' | 'moisture' | 'organicMatter', direction: 1 | -1, count = 2) =>
    ALL_AMENDMENTS
        .filter(a => AmendmentData[a][key] * direction > 0)
        .sort((a, b) => (AmendmentData[b][key] - AmendmentData[a][key]) * direction)
        .slice(0, count)
        .map(a => AmendmentData[a].name)
        .join(' or ')

export interface Advice {
    text: string
    gain: number // how far below full the factor is, for ordering
}

// What would raise a planting's yield, biggest shortfall first: nutrients, pH, moisture, soil type and companions
export const yieldAdvice = (crop: Crops, e: YieldEstimate): Advice[] => {
    const data = CropData[crop]
    const advice: Advice[] = []
    NUTRIENT_KEYS.forEach(k => {
        if(e.nutrients[k] < SHORTFALL) advice.push({ gain: 1 - e.nutrients[k], text: `Add ${NUTRIENT_NAMES[k]}: ${strongest(k, 1)}` })
    })
    if(e.ph < SHORTFALL){
        const low = e.avgPh < data.phMin
        advice.push({
            gain: 1 - e.ph,
            text: low ? `Raise pH from ${e.avgPh.toFixed(1)} toward ${data.phMin}: ${strongest('ph', 1)}`
                : `Lower pH from ${e.avgPh.toFixed(1)} toward ${data.phMax}: ${strongest('ph', -1)}`
        })
    }
    if(e.moisture < SHORTFALL){
        const dry = e.avgMoisture < e.idealMoisture
        advice.push({
            gain: 1 - e.moisture,
            text: dry ? `Too dry (${Math.round(e.avgMoisture)}%, wants ~${e.idealMoisture}%): ${strongest('moisture', 1)}`
                : `Too wet (${Math.round(e.avgMoisture)}%, wants ~${e.idealMoisture}%): ${strongest('moisture', -1)}`
        })
    }
    if(e.soil < SHORTFALL){
        const on = SoilType[e.soilType].toLowerCase(), wants = SoilType[data.soilType].toLowerCase()
        // Clay works sand toward loam and sand works clay toward loam, which helps unless the crop wants the opposite extreme
        const texture = e.soilType === SoilType.Sand && data.soilType !== SoilType.Sand ? 'Clay'
            : e.soilType === SoilType.Clay && data.soilType !== SoilType.Clay ? 'Sand' : null
        advice.push({ gain: 1 - e.soil, text: `Prefers ${wants}, growing on ${on}: build organic matter to offset it (${strongest('organicMatter', 1)})` +
            (texture ? `, or work in ${texture} to turn it toward loam (${TEXTURE_APPLICATIONS} applications)` : '') })
    }
    // Past full yield, richer soil still helps until the limiting nutrient plateaus
    const limiting = e.nutrients[e.limitingNutrient]
    if(limiting >= SHORTFALL && limiting < MAX_NUTRIENT_FACTOR - 0.01)
        advice.push({ gain: MAX_NUTRIENT_FACTOR - limiting, text: `Richer soil can push it past full yield: more ${NUTRIENT_NAMES[e.limitingNutrient]} (${strongest(e.limitingNutrient, 1)})` })
    const missing = data.companionCrops.filter(c => cropAvailable(c) && !e.companions.includes(c))
    if(e.companionBonus < 0.3 && missing.length)
        advice.push({ gain: 0.1, text: `Plant companions next to it (+10% each): ${missing.slice(0, 3).map(c => CropData[c].name).join(', ')}` })
    return advice.sort((a, b) => b.gain - a.gain)
}
