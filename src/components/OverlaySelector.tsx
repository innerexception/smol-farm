import * as React from 'react'
import { Overlay } from '../../enum'
import { useStore } from '../common/store'
import { onSetOverlay } from '../common/Thunks'
import { MOISTURE_VIEW_RANGE } from '../common/Soil'
import { OVERLAY_GRADIENTS } from './scenes/ChunkRenderer'
import { colors, FONT_SIZE } from '../styles/AppStyles'

const OVERLAYS: { overlay: Overlay, label: string, help: string }[] = [
    { overlay: Overlay.Soil, label: 'Soil', help: 'Soil types (sand, loam, clay), pastures, and plantings shaded by expected yield' },
    { overlay: Overlay.Fertility, label: 'Fertility', help: "N, P and K left in the soil (after plantings take theirs) compared with a demanding crop's season of uptake; the scarcest nutrient sets the color" },
    { overlay: Overlay.Moisture, label: 'Moisture', help: `Soil moisture from ${MOISTURE_VIEW_RANGE.dry}% (dry) to ${MOISTURE_VIEW_RANGE.wet}% (wet)` },
]

const LEGEND_LABELS = {
    [Overlay.Soil]: ['Plantings: no yield', 'Full yield'],
    [Overlay.Fertility]: ['Poor', 'Good'],
    [Overlay.Moisture]: ['Dry', 'Wet'],
}

const hex = (color: number) => `#${color.toString(16).padStart(6, '0')}`

const button = { padding: '6px 10px', cursor: 'pointer', fontSize: FONT_SIZE, color: colors.white, border: `1px solid ${colors.darkGray}` }

// Chooses what the map shows, with a legend for the current view
export default () => {
    const overlay = useStore(s => s.overlay)
    const homestead = useStore(s => s.homestead)
    if(!homestead) return null

    return (
        <div style={{ position: 'relative', display: 'flex' }}>
            {OVERLAYS.map(o => (
                <button key={o.overlay} title={o.help} onClick={() => onSetOverlay(o.overlay)}
                    style={{ ...button, background: o.overlay === overlay ? colors.darkGreen : 'rgba(0,0,0,0.75)' }}>
                    {o.label}
                </button>
            ))}
            <div style={{
                position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4, padding: '4px 6px',
                background: 'rgba(0,0,0,0.75)', color: colors.white, fontSize: FONT_SIZE
            }}>
                <div style={{ height: 8, background: `linear-gradient(to right, ${OVERLAY_GRADIENTS[overlay].map(hex).join(', ')})` }}/>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{LEGEND_LABELS[overlay][0]}</span><span>{LEGEND_LABELS[overlay][1]}</span>
                </div>
            </div>
        </div>
    )
}
