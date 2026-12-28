import * as React from 'react'
import { Livestock, LivestockData } from '../../enum'
import { useStore } from '../common/store'
import { onSelectLivestock } from '../common/Thunks'
import { placementStatus } from '../common/Livestock'
import { colors, FONT_SIZE } from '../styles/AppStyles'

const ALL_LIVESTOCK = Object.values(Livestock).filter((v): v is Livestock => typeof v === 'number')

const areaLabel = (sqFt: number) => sqFt >= 43560 / 4 ? `${Number((sqFt / 43560).toPrecision(2))} acre` : `${sqFt.toLocaleString()} sq ft`

export default () => {
    const selected = useStore(s => s.selectedLivestock)
    const homestead = useStore(s => s.homestead)
    if(!homestead) return null

    return (
        <div style={{ flex: 1, overflowY: 'auto', color: colors.white, fontSize: FONT_SIZE }}>
            <div style={{ padding: '6px 10px', color: colors.gray, borderBottom: `1px solid ${colors.darkGray}` }}>
                Drag out a pasture. Its size sets how many animals it holds, and its soil sets how well they're fed.
            </div>
            {ALL_LIVESTOCK.map(kind => {
                const data = LivestockData[kind]
                const status = placementStatus(kind, homestead)
                const selectable = status.ok || kind === selected
                return (
                    <div key={kind} title={status.ok ? undefined : status.reason}
                        onClick={() => selectable && onSelectLivestock(kind)} style={{
                        padding: '6px 10px', cursor: selectable ? 'pointer' : 'not-allowed', opacity: status.ok ? 1 : 0.45,
                        background: kind === selected ? colors.darkGreen : 'transparent',
                        borderBottom: `1px solid ${colors.darkGray}`
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>{kind === Livestock.Chickens ? 'Chicken run' : `Pasture: ${data.name}`}</span>
                            <span style={{ color: colors.gray }}>{data.product}</span>
                        </div>
                        <div style={{ color: colors.gray }}>
                            {areaLabel(data.sqFtPerAnimal)} each{kind === Livestock.Chickens ? ' on good forage, more on poor' : ''}{status.ok ? '' : ` · ${status.short}`}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
