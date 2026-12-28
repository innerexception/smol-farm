import * as React from 'react'
import { AmendmentData, Amendments } from '../../enum'
import { useStore } from '../common/store'
import { onHoverAmendment, onSelectAmendment } from '../common/Thunks'
import { colors, FONT_SIZE } from '../styles/AppStyles'
import { TEXTURE_APPLICATIONS } from '../common/Soil'

const ALL_AMENDMENTS = Object.values(Amendments).filter((v): v is Amendments => typeof v === 'number')

const signed = (v: number) => `${v > 0 ? '+' : ''}${v}`

// Lists only the effects an amendment actually has, e.g. "N +0.8 P +0.65 K +1.9 moist +2"
const effectLabel = (a: Amendments) => {
    const e = AmendmentData[a]
    const parts = [
        e.nitrogen && `N ${signed(e.nitrogen)}`,
        e.phosphorus && `P ${signed(e.phosphorus)}`,
        e.potassium && `K ${signed(e.potassium)}`,
        e.ph && `pH ${signed(e.ph)}`,
        // Organic amendments move moisture toward what the crop needs, either way
        e.moisture && (e.organicMatter > 0 ? `moist ±${Math.abs(e.moisture)}` : `moist ${signed(e.moisture)}`),
        e.organicMatter && `OM ${signed(e.organicMatter)}%`,
        a === Amendments.Clay && `sand → loam in ${TEXTURE_APPLICATIONS}`,
        a === Amendments.Sand && `clay → loam in ${TEXTURE_APPLICATIONS}`
    ].filter(Boolean)
    return parts.length ? parts.join('  ') : 'no modeled effect'
}

export default () => {
    const selected = useStore(s => s.selectedAmendment)

    return (
        <div style={{ flex: 1, overflowY: 'auto', color: colors.white, fontSize: FONT_SIZE }}>
            <div style={{ padding: '6px 10px', color: colors.gray, borderBottom: `1px solid ${colors.darkGray}` }}>
                Per sq ft, one application. Hover to see which plantings it helps:
                <span style={{ color: '#ffaa00' }}> orange</span> where it's the crop's optimal fertilizer,
                <span style={{ color: colors.yellow }}> yellow</span> where it raises yield.
                Organic amendments (moist ±) improve soil structure, moving moisture toward what the crop needs.
            </div>
            {ALL_AMENDMENTS.map(a => (
                <div key={a} title={AmendmentData[a].rate}
                    onClick={() => onSelectAmendment(a)}
                    onMouseEnter={() => onHoverAmendment(a)}
                    onMouseLeave={() => onHoverAmendment(null)}
                    style={{
                        padding: '6px 10px', cursor: 'pointer',
                        background: a === selected ? colors.darkGreen : 'transparent',
                        borderBottom: `1px solid ${colors.darkGray}`
                    }}>
                    <div>{AmendmentData[a].name}</div>
                    <div style={{ color: colors.gray }}>{effectLabel(a)}</div>
                </div>
            ))}
        </div>
    )
}
