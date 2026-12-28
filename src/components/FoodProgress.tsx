import * as React from 'react'
import { useStore } from '../common/store'
import { foodOutlook, KCAL_PER_PERSON_PER_DAY } from '../common/Food'
import { colors, FONT_SIZE } from '../styles/AppStyles'
import DietQuality from './DietQuality'

const BAR_WIDTH = 260

// Share of the family's daily calorie need that stored food plus the year's expected harvests would cover
export default () => {
    const homestead = useStore(s => s.homestead)
    const outlook = React.useMemo(() => homestead ? foodOutlook(homestead) : null, [homestead])
    if(!outlook) return null

    const share = outlook.expectedPerDay / outlook.needPerDay
    const storedShare = outlook.storedPerDay / outlook.needPerDay
    const fill = share >= 1 ? colors.green : share >= 0.5 ? colors.yellow : colors.red
    const kcal = (v: number) => Math.round(v).toLocaleString()

    return (
        <div style={{
                position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)', padding: '6px 10px',
                background: 'rgba(0,0,0,0.75)', color: colors.white, fontSize: FONT_SIZE, border: `1px solid ${colors.darkGray}`
            }}>
            <div title={`${homestead.family} people × ${kcal(KCAL_PER_PERSON_PER_DAY)} kcal/day. Counts stored food plus harvests and animal products expected within the next 12 months, spread over the year.`}
                style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 4 }}>
                <span>Food for next year</span>
                <span>{kcal(outlook.expectedPerDay)} / {kcal(outlook.needPerDay)} kcal/day ({Math.round(share * 100)}%)</span>
            </div>
            {/* Solid: food already stored. Translucent extension: harvests and animal products still to come. */}
            <div title={`Stored: ${kcal(outlook.storedPerDay)} kcal/day. Coming harvests and animal products: ${kcal(outlook.expectedPerDay - outlook.storedPerDay)} kcal/day.`}
                style={{ position: 'relative', width: BAR_WIDTH, height: 10, background: colors.darkGray }}>
                <div style={{ position: 'absolute', left: 0, top: 0, width: `${Math.min(1, share) * 100}%`, height: '100%', background: fill, opacity: 0.4 }}/>
                <div style={{ position: 'absolute', left: 0, top: 0, width: `${Math.min(1, storedShare) * 100}%`, height: '100%', background: fill }}/>
            </div>
            <div style={{ display: 'flex', gap: 12, color: colors.gray, marginTop: 2 }}>
                <span><span style={{ color: fill }}>■</span> stored</span>
                <span><span style={{ color: fill, opacity: 0.4 }}>■</span> coming harvests</span>
            </div>
            <DietQuality/>
            <div style={{ color: colors.gray, marginTop: 4 }}>
                In storage: ({Math.floor(outlook.storedDays)} days of food)
            </div>
            {outlook.laterCalories > 0 && <div style={{ color: colors.gray, marginTop: 4 }}>
                +{kcal(outlook.laterCalories)} kcal/yr from plantings not bearing for over a year
            </div>}
        </div>
    )
}
