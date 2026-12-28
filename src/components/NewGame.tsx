import * as React from 'react'
import { GameMode, Region } from '../../enum'
import { useStore } from '../common/store'
import { onNewHomestead } from '../common/Thunks'
import { GAME_MODES } from '../common/Modes'
import { REGIONS } from '../common/Regions'
import { colors, FONT_SIZE } from '../styles/AppStyles'

const ALL_MODES = Object.values(GameMode) as GameMode[]
const ALL_REGIONS = Object.values(Region) as Region[]

const card = (selected: boolean) => ({
    textAlign: 'left' as const, padding: 12, cursor: 'pointer', fontSize: FONT_SIZE, lineHeight: 1.5,
    background: selected ? '#123312' : colors.black, color: colors.white,
    border: `1px solid ${selected ? colors.green : colors.darkGray}`
})

// Choosing a region and then a game mode generates the homestead; shown until one exists
export default () => {
    const homestead = useStore(s => s.homestead)
    const [region, setRegion] = React.useState(Region.NewEngland)
    if(homestead) return null

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.85)', color: colors.white, fontSize: FONT_SIZE, overflowY: 'auto'
        }}>
            <div style={{ maxWidth: 760, padding: 16 }}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>Choose your homestead</div>
                <div style={{ color: colors.gray, marginBottom: 16 }}>March 1835. A family of two, a winter's stores, and the growing season ahead.</div>

                <div style={{ marginBottom: 6 }}>Region</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12, marginBottom: 16 }}>
                    {ALL_REGIONS.map(r => (
                        <button key={r} onClick={() => setRegion(r)} style={card(r === region)}>
                            <div style={{ fontSize: 14 }}>{REGIONS[r].name}</div>
                            <div style={{ color: colors.green, marginBottom: 6 }}>{REGIONS[r].states}</div>
                            <div style={{ color: colors.gray }}>{REGIONS[r].description}</div>
                        </button>
                    ))}
                </div>

                <div style={{ marginBottom: 6 }}>Size</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
                    {ALL_MODES.map(mode => (
                        <button key={mode} onClick={() => onNewHomestead(mode, region)} style={card(false)}>
                            <div style={{ fontSize: 14 }}>{GAME_MODES[mode].name}</div>
                            <div style={{ color: colors.green, marginBottom: 6 }}>{GAME_MODES[mode].size}</div>
                            <div style={{ color: colors.gray }}>{GAME_MODES[mode].description}</div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}
