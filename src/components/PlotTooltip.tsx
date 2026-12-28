import * as React from 'react'
import { AmendmentData, CropData, Crops, Livestock, LivestockData, SoilType } from '../../enum'
import { useStore } from '../common/store'
import { canPlant, fieldAmendmentEffect, fieldPlantingsAt } from '../common/Planting'
import { estimateYield, plantingYield, YieldEstimate, yieldShare } from '../common/Yield'
import { yieldAdvice } from '../common/Advice'
import { formatShortDate } from '../common/Time'
import { cultivatedOmLoss, fertility, mineralRelease, nitrogenRelease, TEXTURE_APPLICATIONS, winterLeaching } from '../common/Soil'
import { squareArea, squareSideLabel } from '../common/Scale'
import { plantingStatus } from '../common/Season'
import { pastureYearlyCalories, placementStatus, spacePerAnimal } from '../common/Livestock'
import { colors, FONT_SIZE } from '../styles/AppStyles'

const percent = (factor: number) => `${Math.round(factor * 100)}%`

// Grams to 2 significant figures, without trailing exponent notation for small values
const grams = (v: number) => `${v >= 10 ? Math.round(v) : Number(v.toPrecision(2))} g`


// Colors a yield factor green at full strength, yellow for a moderate penalty, red for a severe one
const factorColor = (factor: number) => factor >= 0.95 ? colors.green : factor >= 0.7 ? colors.yellow : colors.red

const section = { marginTop: 6, borderTop: `1px solid ${colors.darkGray}`, paddingTop: 4 }

// A crop's yield as a share of full yield, and what would raise it
const YieldBreakdown = ({ crop, estimate }: { crop: Crops, estimate: YieldEstimate }) => {
    const share = yieldShare(estimate)
    const advice = yieldAdvice(crop, estimate)
    return <>
        <div style={{ color: factorColor(share) }}>Yield: {percent(share)} of full{estimate.baseCalories > 0 ? ` (${estimate.calories.toLocaleString()} kcal)` : ''}</div>
        {advice.length > 0
            ? <div>To raise it:{advice.map(a => <div key={a.text} style={{ color: colors.gray }}>• {a.text}</div>)}</div>
            : <div style={{ color: colors.gray }}>Nothing is holding it back</div>}
    </>
}

export default () => {
    const hovered = useStore(s => s.hoveredPlot)
    const homestead = useStore(s => s.homestead)
    const selectedCrop = useStore(s => s.selectedCrop)
    const selectedAmendment = useStore(s => s.selectedAmendment)
    const selectedLivestock = useStore(s => s.selectedLivestock)
    const area = useStore(s => s.areaSelection)
    const plot = hovered ? homestead?.plots[hovered.row]?.[hovered.col] : null
    const planting = plot?.cropId ? homestead.plantings[plot.cropId] : null
    const pasture = plot?.pastureId ? homestead.pastures[plot.pastureId] : null
    const stockable = homestead && selectedLivestock !== null ? placementStatus(selectedLivestock, homestead) : null

    const season = homestead && selectedCrop !== null ? plantingStatus(selectedCrop, homestead) : null

    const preview = React.useMemo(() => {
        if(!plot || selectedCrop === null || !season.ok) return null
        if(!canPlant(homestead.plots, selectedCrop, hovered.row, hovered.col)) return 'blocked'
        return estimateYield(homestead, selectedCrop, hovered.row, hovered.col)
    }, [homestead, selectedCrop, hovered])

    const plantingEstimate = React.useMemo(() => planting ? plantingYield(homestead, planting) : null, [homestead, planting])

    const amendment = React.useMemo(() =>
        planting && selectedAmendment !== null
            ? { ...fieldAmendmentEffect(homestead, fieldPlantingsAt(homestead, hovered.row, hovered.col), selectedAmendment), plantings: fieldPlantingsAt(homestead, hovered.row, hovered.col).length }
            : null,
    [homestead, planting, selectedAmendment])

    if(!plot) return null

    return (
        <div style={{
            position: 'absolute', top: 8, right: 8, padding: '6px 10px', pointerEvents: 'none', maxWidth: 340,
            background: 'rgba(0,0,0,0.75)', color: colors.white, fontSize: FONT_SIZE, lineHeight: 1.6
        }}>
            <div>Soil: {SoilType[plot.soilType]}, pH {plot.ph.toFixed(1)}, moisture {plot.moisture}%, organic matter {plot.organicMatter.toFixed(2)}%</div>
            <div>Square {squareSideLabel()} × {squareSideLabel()}: available N {grams(plot.nitrogen)}, P {grams(plot.phosphorus)}, K {grams(plot.potassium)}</div>
            {(plot.textureShift ?? 0) > 0 && <div style={{ color: colors.gray }}>Working toward loam: {plot.textureShift} of {TEXTURE_APPLICATIONS} applications</div>}
            <div style={{ color: factorColor(fertility(plot).score) }}>Soil fertility: {percent(fertility(plot).score)} of a demanding crop's needs, in what's left after plantings take theirs{fertility(plot).score < 1 ? `, limited by ${fertility(plot).limiting}` : ''}</div>
            <div style={{ color: colors.gray }}>
                Each Mar 1: organic matter releases N +{grams(nitrogenRelease(plot))}, minerals P +{grams(mineralRelease(plot.soilType).phosphorus * squareArea())} and K +{grams(mineralRelease(plot.soilType).potassium * squareArea())}; {percent(winterLeaching(plot.soilType))} of unused N leaches over winter
                {plot.cultivated && `; cultivated this year, so it will lose ${percent(cultivatedOmLoss())} of its organic matter`}
            </div>
            {planting && <div style={section}>
                <div>{CropData[planting.crop].name} ({planting.plantCount} plant{planting.plantCount === 1 ? '' : 's'}), harvest in {planting.nextHarvestDay - planting.growthDays} days</div>
                {CropData[planting.crop].perennial && <div style={{ color: colors.gray }}>Perennial: bears every year, drawing that year's nutrients from its squares</div>}
                <YieldBreakdown crop={planting.crop} estimate={plantingEstimate}/>
            </div>}
            {!area && amendment && <div style={section}>
                <div>Apply {AmendmentData[selectedAmendment].name} to this field ({amendment.plantings} planting{amendment.plantings === 1 ? '' : 's'}): {amendment.before.toLocaleString()} → {amendment.after.toLocaleString()} kcal
                    <span style={{ color: amendment.after > amendment.before ? colors.green : colors.gray }}> ({amendment.after >= amendment.before ? '+' : ''}{(amendment.after - amendment.before).toLocaleString()})</span>
                </div>
                {CropData[planting.crop].optimalFertilizer === selectedAmendment && <div style={{ color: '#ffaa00' }}>Optimal fertilizer for {CropData[planting.crop].name}</div>}
            </div>}
            {!area && selectedAmendment !== null && !planting && <div style={{ ...section, color: colors.gray }}>Click a field or pasture to apply {AmendmentData[selectedAmendment].name}</div>}
            {season && !season.ok && <div style={{ ...section, color: colors.red }}>Can't plant {CropData[selectedCrop].name} now. {season.reason}</div>}
            {area && selectedCrop !== null && season?.ok && <div style={section}>
                <div>Planting {area.count} × {CropData[selectedCrop].name} on release</div>
                {area.skipped > 0 && <div style={{ color: colors.red }}>{area.skipped} blocked, will be skipped</div>}
            </div>}
            {pasture && <div style={section}>
                <div>{pasture.kind === Livestock.Chickens ? 'Chicken run' : `Pasture: ${LivestockData[pasture.kind].name}`}, {pasture.animals} {pasture.kind === Livestock.Cow ? (pasture.animals === 1 ? 'cow' : 'cows') : pasture.kind === Livestock.Pigs ? (pasture.animals === 1 ? 'hog' : 'hogs') : 'hens'}</div>
                {pasture.grazingShare < 1 && <div style={{ color: colors.yellow }}>
                    Only {percent(pasture.grazingShare)} of the grazing they need ({Math.round(pasture.rows * pasture.cols * squareArea()).toLocaleString()} of {Math.round(pasture.animals * LivestockData[pasture.kind].sqFtPerAnimal).toLocaleString()} sq ft); output scales down
                </div>}
                <div style={{ color: factorColor(pasture.forage) }}>Forage: {percent(pasture.forage)} (how well its grass grows on this soil)</div>
                {pasture.kind === Livestock.Chickens && <div style={{ color: colors.gray }}>
                    {Math.round(spacePerAnimal(pasture.kind, pasture.forage))} sq ft per hen at this forage; improving the soil makes room for more
                </div>}
                <div>{LivestockData[pasture.kind].product}: ~{Math.round(pastureYearlyCalories(pasture)).toLocaleString()} kcal/yr{LivestockData[pasture.kind].slaughter ? ', at the November slaughter' : ', through the season'}</div>
                <div style={{ color: colors.gray }}>Each spring the animals' manure feeds this ground</div>
            </div>}
            {stockable && !stockable.ok && <div style={{ ...section, color: colors.red }}>Can't stock now. {stockable.reason}</div>}
            {area && selectedLivestock !== null && stockable?.ok && <div style={section}>
                <div>{area.count > 0 ? `${area.count} ${LivestockData[selectedLivestock].name.toLowerCase()} on release` : `Too small for ${LivestockData[selectedLivestock].name.toLowerCase()}`}</div>
                {area.skipped > 0 && <div style={{ color: colors.red }}>{area.skipped} squares already in use: the pasture must be all open ground</div>}
            </div>}
            {!area && preview === 'blocked' && <div style={{ ...section, color: colors.red }}>Can't plant {CropData[selectedCrop].name} here</div>}
            {!area && preview && preview !== 'blocked' && <div style={section}>
                <div>Planting {CropData[selectedCrop].name}, ready ~{season.ok && formatShortDate(season.harvest)}</div>
                <YieldBreakdown crop={selectedCrop} estimate={preview}/>
            </div>}
        </div>
    )
}
