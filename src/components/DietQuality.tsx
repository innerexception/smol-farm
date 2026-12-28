import * as React from 'react'
import { CropData, LivestockData } from '../../enum'
import { useStore } from '../common/store'
import { assessDiet, bestCropsFor, DietRating, livestockFor, NUTRIENT_INFO } from '../common/Diet'
import { colors } from '../styles/AppStyles'

const RATING_COLORS: Record<DietRating, string> = {
    [DietRating.Starving]: colors.red,
    [DietRating.Poor]: '#ffaa00',
    [DietRating.Fair]: colors.yellow,
    [DietRating.Good]: colors.green,
}

const amount = (v: number) => v >= 100 ? Math.round(v).toLocaleString() : Number(v.toPrecision(2)).toString()

// Whether the coming year's food would sustain the family, with a hover explanation of what's lacking and which
// crops would help most
export default () => {
    const homestead = useStore(s => s.homestead)
    const [hovered, setHovered] = React.useState(false)
    const diet = React.useMemo(() => homestead ? assessDiet(homestead) : null, [homestead])
    const suggestions = React.useMemo(() =>
        hovered && diet ? diet.shortfalls.map(n => ({ nutrient: n, crops: bestCropsFor(homestead, n), livestock: livestockFor(homestead, n) })) : [],
    [hovered, diet, homestead])
    if(!diet) return null

    return (
        <div style={{ position: 'relative', marginTop: 4 }}>
            Current Diet: <span onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
                style={{ color: RATING_COLORS[diet.rating], fontWeight: 'bold', cursor: 'help', borderBottom: '1px dotted' }}>
                {diet.rating}
            </span>
            {hovered && <div style={{
                position: 'absolute', bottom: '100%', left: 0, marginBottom: 8, width: 340, padding: '6px 10px',
                background: 'rgba(0,0,0,0.9)', border: `1px solid ${colors.darkGray}`, lineHeight: 1.6, pointerEvents: 'none'
            }}>
                <div style={{ color: colors.gray }}>Expected harvests within a year plus storage, per day, for {homestead.family} people. Includes a year of the pastures' animal products; foraging isn't counted.</div>
                {(Object.keys(NUTRIENT_INFO) as (keyof typeof NUTRIENT_INFO)[]).map(n => (
                    <div key={n} style={{ color: diet.coverage[n] >= 1 ? colors.green : diet.coverage[n] >= 0.5 ? colors.yellow : colors.red }}>
                        {NUTRIENT_INFO[n].label}: {amount(diet.perDay[n])} of {amount(NUTRIENT_INFO[n].perPerson * homestead.family)} {NUTRIENT_INFO[n].unit}/day ({Math.round(diet.coverage[n] * 100)}%)
                    </div>
                ))}
                {diet.problems.length > 0 && <div style={{ marginTop: 4 }}>
                    {diet.problems.map(p => <div key={p}>• {p}</div>)}
                </div>}
                {suggestions.length > 0 && <div style={{ marginTop: 4 }}>
                    <div style={{ color: colors.gray }}>Most per sq ft:</div>
                    {suggestions.map(({ nutrient, crops, livestock }) => (
                        <div key={nutrient}>
                            {NUTRIENT_INFO[nutrient].label}: {crops.map(({ crop, now }) => now ? CropData[crop].name : `${CropData[crop].name} (later)`).join(', ')}
                            {livestock.length > 0 && `; or keep ${livestock.map(k => `${LivestockData[k].name.toLowerCase()} (${LivestockData[k].product.toLowerCase()})`).join(', ')}`}
                        </div>
                    ))}
                </div>}
                {diet.rating === DietRating.Good && <div style={{ marginTop: 4 }}>The garden alone would keep the family fed and healthy this year.</div>}
            </div>}
        </div>
    )
}
