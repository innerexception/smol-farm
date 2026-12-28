import * as React from 'react'
import { useStore } from '../common/store'
import { onStartOver } from '../common/Thunks'
import { KCAL_PER_PERSON_PER_DAY } from '../common/Food'
import { colors, FONT_SIZE } from '../styles/AppStyles'

// Shown when the family runs out of food; starting over returns to the mode chooser
export default () => {
    const gameOver = useStore(s => s.gameOver)
    const family = useStore(s => s.homestead?.family ?? 2)
    if(!gameOver) return null

    const yearlyNeed = family * KCAL_PER_PERSON_PER_DAY * 365

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.85)', color: colors.white, fontSize: FONT_SIZE
        }}>
            <div style={{ maxWidth: 420, padding: 20, background: colors.black, border: `1px solid ${colors.darkGray}`, lineHeight: 1.6 }}>
                <div style={{ fontSize: 20, color: colors.red, marginBottom: 8 }}>The stores ran out</div>
                <div>On {gameOver.date}, {gameOver.daysSurvived} days after arriving, the family had less than a day's food left.</div>
                <div style={{ color: colors.gray, marginTop: 8 }}>
                    A family of {family} needs about {Math.round(yearlyNeed / 1e6 * 10) / 10} million kcal a year. Settlers bridged the gap
                    with dense staples like potatoes, corn and beans, stored roots and grain through winter, and kept the
                    soil fed with manure so each year's harvest held up.
                </div>
                <button onClick={onStartOver} style={{
                    marginTop: 16, padding: '8px 14px', cursor: 'pointer', fontSize: FONT_SIZE,
                    background: colors.darkGreen, color: colors.white, border: 'none'
                }}>
                    Start over
                </button>
            </div>
        </div>
    )
}
