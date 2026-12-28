import * as React from 'react'
import { CropData, Crops } from '../../enum'
import { useStore } from '../common/store'
import { onHoverCrop, onSelectCrop } from '../common/Thunks'
import { cropFootprint, cropPlantCount } from '../common/Planting'
import { plantingStatus } from '../common/Season'
import { formatShortDate } from '../common/Time'
import { nutrientPerSqFt } from '../common/Diet'
import { cropAvailable, growthTime } from '../common/Regions'
import { colors, FONT_SIZE } from '../styles/AppStyles'

const ALL_CROPS = Object.values(Crops).filter((v): v is Crops => typeof v === 'number')

// How long until the first harvest, for crops that take a year or more (fruit trees, vines, asparagus and the like);
// null for crops harvested within the year
const waitLabel = (crop: Crops) => {
    const days = growthTime(crop)
    if(days < 365) return null
    const years = days / 365
    return years < 1.75 ? `first harvest in ~${Math.round(days / 30.4)} months` : `first harvest in ~${Math.round(years)} years`
}

const footprintLabel = (crop: Crops) => {
    const size = cropFootprint(crop)
    return size > 1 ? `${size}×${size} sq` : `${cropPlantCount(crop).toLocaleString()} per sq`
}

export default () => {
    const selected = useStore(s => s.selectedCrop)
    const homestead = useStore(s => s.homestead)
    // The region's crops; square size (so footprints and density) and region only change with a new homestead
    const plotSize = homestead?.plotSizeInches, region = homestead?.region
    const sorted = React.useMemo(() => ALL_CROPS
        .filter(cropAvailable)
        .map(crop => ({ crop, density: nutrientPerSqFt(crop, 'calories') }))
        .sort((a, b) => b.density - a.density), [plotSize, region])
    if(!homestead) return null

    return (
        <div style={{ flex: 1, overflowY: 'auto', color: colors.white, fontSize: FONT_SIZE }}>
            <div style={{ padding: '6px 10px', color: colors.gray, borderBottom: `1px solid ${colors.darkGray}` }}>
                Sorted by calories per sq ft at full yield. Poor soil, pH or moisture lowers the real harvest.
            </div>
            {sorted.map(({ crop, density }) => {
                // Out-of-season crops are dimmed and can't be selected; the selected crop stays selectable to deselect it
                const status = plantingStatus(crop, homestead)
                const selectable = status.ok || crop === selected
                return (
                    <div key={crop} title={status.ok ? undefined : status.reason}
                        onClick={() => selectable && onSelectCrop(crop)}
                        onMouseEnter={() => onHoverCrop(crop)} onMouseLeave={() => onHoverCrop(null)} style={{
                        padding: '6px 10px', cursor: selectable ? 'pointer' : 'not-allowed', opacity: status.ok ? 1 : 0.45,
                        background: crop === selected ? colors.darkGreen : 'transparent',
                        borderBottom: `1px solid ${colors.darkGray}`
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>{CropData[crop].name}</span>
                            <span style={{ color: colors.gray }}>{footprintLabel(crop)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: colors.gray }}>
                            <span>
                                {status.ok ? (waitLabel(crop) ? <span style={{ color: colors.yellow }}>{waitLabel(crop)}</span> : `ready ~${formatShortDate(status.harvest)}`) : status.short}
                                {!status.ok && waitLabel(crop) && <span style={{ color: colors.yellow }}> · {waitLabel(crop)}</span>}
                            </span>
                            <span>{density > 0 ? `${density >= 10 ? Math.round(density) : density.toFixed(1)} kcal/sq ft` : 'not food'}</span>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
