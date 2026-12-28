import { CropData, Crops, FrostTolerance, Livestock, LivestockData, Region, SoilType } from "../../enum"

// Where a crop's growing differs from its CropData defaults in a region. months lists every month it can be planted
// (and may wrap past the new year); without it the crop uses CropData's plantingMonthEarliest-Latest.
interface CropRegionInfo {
    months?: number[]
    growthTimeDays?: number
    yieldFactor?: number // share of CropData's full yield the crop reaches here
}

interface SoilValues { moisture: number, organicMatter: number, phosphorus: number, potassium: number, ph: number }

interface RegionData {
    name: string
    states: string
    description: string
    crops: Crops[] // grown here
    cropInfo: Partial<Record<Crops, CropRegionInfo>>
    // The fall frost that kills each hardiness class, or null where it doesn't come
    killingFrost: Record<FrostTolerance, { month: number, day: number, label: string } | null>
    // When summer heat sets in where it ends cool-season crops, or null where summers are mild
    heatStart: { month: number, day: number } | null
    soilMix: Record<SoilType, number> // share of the land in each soil type
    // Typical starting values per soil type; nutrient amounts are grams per sq ft (see Soil.ts)
    soilBaselines: Record<SoilType, SoilValues>
    raisedBed: SoilValues
    nitrogenPerOmPercent: number // lb N/acre a season from each 1% organic matter
    cultivatedOmLoss: number // share of organic matter lost each year a square is cultivated
    winterLeaching: Record<SoilType, number> // share of unused N lost each winter
    mineralRelease: Record<SoilType, { phosphorus: number, potassium: number }> // grams per sq ft each spring
    livestock: Partial<Record<Livestock, Partial<LivestockMetaData>>>
    startingFood: { type: Crops, amount: number }[] // kcal
}

const NE_CROPS = (Object.values(Crops).filter(v => typeof v === 'number') as Crops[])
    .filter(c => c < Crops.SweetPotato || c === Crops.Pepper || c === Crops.Eggplant)

export const REGIONS: Record<Region, RegionData> = {
    [Region.NewEngland]: {
        name: 'New England',
        states: 'Massachusetts, Connecticut, Vermont and neighbors',
        description: 'Short growing season between hard frosts, mild summers, and acidic, stony soils that many 1830s farms had already worn thin.',
        crops: NE_CROPS,
        cropInfo: {},
        // Median first 32°F and 28°F frosts for Worcester, MA (Oct 17 and Oct 26, UMass freeze/frost tables, modern
        // normals) moved a week earlier for the colder 1830s; hardy crops last until a mid-November deep freeze. Estimates.
        killingFrost: {
            [FrostTolerance.Tender]: { month: 10, day: 10, label: 'first frost' },
            [FrostTolerance.HalfHardy]: { month: 10, day: 19, label: 'first hard frost' },
            [FrostTolerance.Hardy]: { month: 11, day: 15, label: 'deep freeze' },
            [FrostTolerance.Overwinters]: null,
        },
        heatStart: null,
        soilMix: { [SoilType.Sand]: 1 / 3, [SoilType.Loam]: 1 / 3, [SoilType.Clay]: 1 / 3 },
        // Unlimed, unmanured fields. Organic matter ~1.5/3.5/4%; P ~12/20/15 lb/acre; K ~60/120/180 lb/acre (estimates for
        // low-to-medium soil tests); pH 5.0-6.0, typical before liming.
        soilBaselines: {
            [SoilType.Sand]: { moisture: 12, organicMatter: 1.5, phosphorus: 0.12, potassium: 0.62, ph: 5.0 },
            [SoilType.Loam]: { moisture: 25, organicMatter: 3.5, phosphorus: 0.21, potassium: 1.25, ph: 5.5 },
            [SoilType.Clay]: { moisture: 38, organicMatter: 4.0, phosphorus: 0.16, potassium: 1.87, ph: 5.8 },
        },
        // Raised beds built up with years of compost (estimates)
        raisedBed: { moisture: 28, organicMatter: 6, phosphorus: 0.4, potassium: 1.8, ph: 6.5 },
        // ~20 lb N/acre per 1% organic matter (UMass New England Vegetable Management Guide; Minnesota Extension)
        nitrogenPerOmPercent: 20,
        // Continuously cropped plots like the Morrow Plots lost a third to a half of their organic matter over decades (estimate)
        cultivatedOmLoss: 0.012,
        // Sandy soils lose several times more nitrate over winter than loams (estimates)
        winterLeaching: { [SoilType.Sand]: 0.6, [SoilType.Loam]: 0.3, [SoilType.Clay]: 0.15 },
        // Slow mineralization of organic P and weathering of K-bearing minerals (estimates)
        mineralRelease: {
            [SoilType.Sand]: { phosphorus: 0.052, potassium: 0.10 },
            [SoilType.Loam]: { phosphorus: 0.10, potassium: 0.26 },
            [SoilType.Clay]: { phosphorus: 0.083, potassium: 0.42 },
        },
        livestock: {},
        // A late-winter larder: corn meal and rye for "rye 'n' injun" bread, dried beans, cellar potatoes, dried apples
        startingFood: [
            { type: Crops.Corn, amount: 640_000 },
            { type: Crops.Rye, amount: 285_000 },
            { type: Crops.BeanCommon, amount: 215_000 },
            { type: Crops.Potato, amount: 215_000 },
            { type: Crops.Apple, amount: 70_000 },
        ],
    },

    [Region.Midwest]: {
        name: 'Midwest',
        states: 'Ohio, Indiana and Illinois',
        description: 'Deep, dark prairie and woodland soils, far richer than New England\'s, with hot summers and cold winters much like it. Corn, wheat and hogs country.',
        // New England's crops, less cranberries (a bog crop), plus sweet potatoes, grown in the region's southern parts
        crops: [...NE_CROPS.filter(c => c !== Crops.Cranberry), Crops.SweetPotato],
        // Corn does especially well on deep prairie loam (estimate)
        cropInfo: {
            [Crops.Corn]: { yieldFactor: 1.15 },
        },
        // Median first 32°F and 28°F frosts for Springfield, IL (Oct 20 and Oct 30, NWS Central Illinois, modern normals)
        // moved a week earlier for the colder 1830s; hardy crops last until a late-November deep freeze. Estimates.
        killingFrost: {
            [FrostTolerance.Tender]: { month: 10, day: 13, label: 'first frost' },
            [FrostTolerance.HalfHardy]: { month: 10, day: 23, label: 'first hard frost' },
            [FrostTolerance.Hardy]: { month: 11, day: 20, label: 'deep freeze' },
            [FrostTolerance.Overwinters]: null,
        },
        heatStart: null,
        // Mostly silt loams and clay loams, with little sand (estimate)
        soilMix: { [SoilType.Sand]: 0.1, [SoilType.Loam]: 0.55, [SoilType.Clay]: 0.35 },
        // Freshly broken prairie and cleared woodland: high organic matter (~5% in loam; the Morrow Plots in Illinois still
        // held ~3.6% after decades of cropping), near-neutral pH and good reserves of P and K (estimates)
        soilBaselines: {
            [SoilType.Sand]: { moisture: 12, organicMatter: 2.0, phosphorus: 0.15, potassium: 0.8, ph: 5.8 },
            [SoilType.Loam]: { moisture: 25, organicMatter: 5.0, phosphorus: 0.3, potassium: 1.8, ph: 6.3 },
            [SoilType.Clay]: { moisture: 38, organicMatter: 5.5, phosphorus: 0.25, potassium: 2.3, ph: 6.5 },
        },
        raisedBed: { moisture: 28, organicMatter: 7, phosphorus: 0.45, potassium: 2.0, ph: 6.6 },
        nitrogenPerOmPercent: 20,
        // Unfertilized Morrow Plots soil carbon fell from 21.1 to 14.0 g/kg between 1904 and 1955, about 0.8% a year
        cultivatedOmLoss: 0.008,
        // As New England (estimates)
        winterLeaching: { [SoilType.Sand]: 0.6, [SoilType.Loam]: 0.3, [SoilType.Clay]: 0.15 },
        // Younger, less weathered soils release somewhat more P and K (estimates)
        mineralRelease: {
            [SoilType.Sand]: { phosphorus: 0.06, potassium: 0.12 },
            [SoilType.Loam]: { phosphorus: 0.12, potassium: 0.3 },
            [SoilType.Clay]: { phosphorus: 0.10, potassium: 0.45 },
        },
        livestock: {},
        // Corn meal, wheat flour, dried beans, potatoes and dried apples
        startingFood: [
            { type: Crops.Corn, amount: 700_000 },
            { type: Crops.Wheat, amount: 250_000 },
            { type: Crops.BeanCommon, amount: 200_000 },
            { type: Crops.Potato, amount: 200_000 },
            { type: Crops.Apple, amount: 75_000 },
        ],
    },

    [Region.Southeast]: {
        name: 'Southeast',
        states: 'Florida, southern Georgia and coastal South Carolina',
        description: 'Long, hot, humid seasons with no hard freeze. Warm crops grow spring to fall; greens, peas, roots and small grains are winter crops, done before the summer heat. Sandy soils lose organic matter and nutrients fast.',
        crops: [
            // Warm season
            Crops.Corn, Crops.Squash, Crops.Pumpkin, Crops.BeanCommon, Crops.BeanLima, Crops.Sunflower, Crops.Tobacco,
            Crops.Gourd, Crops.Millet, Crops.Hemp, Crops.Cucumber, Crops.Melon, Crops.Watermelon, Crops.Tomato,
            Crops.JerusalemArtichoke, Crops.SweetPotato, Crops.Cowpea, Crops.Okra, Crops.Peanut, Crops.Rice,
            Crops.Sugarcane, Crops.Cotton, Crops.GuineaCorn, Crops.Pepper, Crops.Eggplant, Crops.Sesame,
            // Cool season, grown fall to spring
            Crops.Cabbage, Crops.Collards, Crops.Kale, Crops.Mustard, Crops.Turnip, Crops.Rutabaga, Crops.Lettuce,
            Crops.Spinach, Crops.Endive, Crops.Chard, Crops.Beet, Crops.Carrot, Crops.Radish, Crops.Onion, Crops.Garlic,
            Crops.Leek, Crops.Shallot, Crops.Pea, Crops.SnowPea, Crops.FieldPea, Crops.BroadBean, Crops.Potato,
            Crops.Celery, Crops.Cress, Crops.Sorrel, Crops.Orach, Crops.Strawberry, Crops.Wheat, Crops.Rye, Crops.Oats,
            Crops.Barley, Crops.Clover, Crops.Hay,
            // Herbs
            Crops.Parsley, Crops.Dill, Crops.Coriander, Crops.Fennel, Crops.Chive, Crops.Thyme, Crops.Sage, Crops.Mint,
            Crops.Borage, Crops.Chamomile, Crops.Savory, Crops.Marjoram, Crops.Rosemary, Crops.Hyssop, Crops.Tansy,
            Crops.Comfrey,
            // Fruit
            Crops.Orange, Crops.Fig, Crops.Muscadine, Crops.Peach, Crops.Plum, Crops.Pear, Crops.Quince, Crops.Blueberry,
            Crops.Asparagus,
        ],
        // Planting months for the coastal plain (USDA zones 8b-9b), following the pattern of Florida and Georgia extension
        // planting calendars (estimates, not checked against them). Growing times stretch for crops grown through the cool winter, and shorten for quick spring and winter-grain
        // varieties that have to finish before the heat. Yield factors are estimates for crops
        // held back by heat, humidity, disease or too few winter chill hours.
        cropInfo: {
            [Crops.Corn]: { months: [2, 3, 4], yieldFactor: 0.8 },
            [Crops.Squash]: { months: [2, 3, 4, 8] },
            [Crops.Pumpkin]: { months: [3, 4, 7] },
            [Crops.BeanCommon]: { months: [2, 3, 4, 8, 9] },
            [Crops.BeanLima]: { months: [3, 4, 5, 6] },
            [Crops.Sunflower]: { months: [3, 4, 5] },
            [Crops.Tobacco]: { months: [2, 3] },
            [Crops.Gourd]: { months: [3, 4, 5] },
            [Crops.Millet]: { months: [4, 5, 6] },
            [Crops.Hemp]: { months: [3, 4] },
            [Crops.Cucumber]: { months: [2, 3, 4, 8, 9], yieldFactor: 0.8 },
            [Crops.Melon]: { months: [2, 3, 4], yieldFactor: 0.9 },
            [Crops.Watermelon]: { months: [2, 3, 4] },
            [Crops.Tomato]: { months: [2, 3, 8], yieldFactor: 0.7 },
            [Crops.JerusalemArtichoke]: { months: [2, 3] },
            [Crops.SweetPotato]: { months: [4, 5, 6] },
            [Crops.Cowpea]: { months: [4, 5, 6, 7] },
            [Crops.Okra]: { months: [3, 4, 5, 6] },
            [Crops.Peanut]: { months: [3, 4, 5] },
            [Crops.Rice]: { months: [3, 4, 5] },
            [Crops.Sugarcane]: { months: [9, 10, 11, 1, 2] },
            [Crops.Cotton]: { months: [4, 5] },
            [Crops.GuineaCorn]: { months: [3, 4, 5, 6] },
            [Crops.Pepper]: { months: [2, 3, 8] },
            [Crops.Eggplant]: { months: [2, 3, 8] },
            [Crops.Sesame]: { months: [4, 5, 6] },
            [Crops.Cabbage]: { months: [9, 10, 11, 12, 1], growthTimeDays: 110, yieldFactor: 0.8 },
            [Crops.Collards]: { months: [8, 9, 10, 2, 3] },
            [Crops.Kale]: { months: [9, 10, 11, 1, 2] },
            [Crops.Mustard]: { months: [9, 10, 11, 1, 2, 3] },
            [Crops.Turnip]: { months: [8, 9, 10, 2, 3] },
            [Crops.Rutabaga]: { months: [9, 10] },
            [Crops.Lettuce]: { months: [9, 10, 11, 12, 1, 2], yieldFactor: 0.8 },
            [Crops.Spinach]: { months: [10, 11, 12, 1] },
            [Crops.Endive]: { months: [9, 10] },
            [Crops.Chard]: { months: [9, 10, 11, 2, 3] },
            [Crops.Beet]: { months: [9, 10, 11, 1, 2] },
            [Crops.Carrot]: { months: [9, 10, 11, 12, 1, 2], growthTimeDays: 90, yieldFactor: 0.9 },
            [Crops.Radish]: { months: [9, 10, 11, 12, 1, 2, 3] },
            [Crops.Onion]: { months: [9, 10, 11], growthTimeDays: 170, yieldFactor: 0.8 },
            [Crops.Garlic]: { months: [10, 11], growthTimeDays: 180 },
            [Crops.Leek]: { months: [9, 10, 11] },
            [Crops.Shallot]: { months: [10, 11, 12] },
            [Crops.Pea]: { months: [11, 12, 1, 2], yieldFactor: 0.7 },
            [Crops.SnowPea]: { months: [11, 12, 1, 2], yieldFactor: 0.7 },
            [Crops.FieldPea]: { months: [11, 12, 1] },
            [Crops.BroadBean]: { months: [10, 11, 12], growthTimeDays: 150 },
            [Crops.Potato]: { months: [1, 2, 9], growthTimeDays: 90, yieldFactor: 0.6 },
            [Crops.Celery]: { months: [9, 10] },
            [Crops.Cress]: { months: [10, 11, 12, 1, 2] },
            [Crops.Sorrel]: { months: [10, 11] },
            [Crops.Orach]: { months: [10, 11, 1, 2] },
            [Crops.Strawberry]: { months: [10, 11], growthTimeDays: 150 },
            [Crops.Wheat]: { months: [11, 12], growthTimeDays: 150, yieldFactor: 0.5 },
            [Crops.Rye]: { months: [10, 11, 12], growthTimeDays: 150, yieldFactor: 0.7 },
            [Crops.Oats]: { months: [10, 11, 12], growthTimeDays: 150, yieldFactor: 0.8 },
            [Crops.Barley]: { months: [11, 12], growthTimeDays: 150, yieldFactor: 0.6 },
            [Crops.Clover]: { months: [10, 11], growthTimeDays: 180 },
            [Crops.Hay]: { months: [9, 10, 11, 2, 3] },
            [Crops.Parsley]: { months: [9, 10, 11, 1, 2] },
            [Crops.Dill]: { months: [10, 11, 12, 1, 2] },
            [Crops.Coriander]: { months: [10, 11, 12, 1] },
            [Crops.Fennel]: { months: [10, 11, 1, 2] },
            [Crops.Chive]: { months: [10, 11, 2, 3] },
            [Crops.Thyme]: { months: [10, 11, 2, 3] },
            [Crops.Sage]: { months: [10, 11, 2, 3] },
            [Crops.Mint]: { months: [2, 3, 10] },
            [Crops.Borage]: { months: [10, 11, 2] },
            [Crops.Chamomile]: { months: [10, 11, 12] },
            [Crops.Savory]: { months: [2, 3] },
            [Crops.Marjoram]: { months: [2, 3, 10] },
            [Crops.Rosemary]: { months: [2, 3, 10] },
            [Crops.Hyssop]: { months: [2, 3, 10] },
            [Crops.Tansy]: { months: [2, 3] },
            [Crops.Comfrey]: { months: [2, 3, 10] },
            [Crops.Orange]: { months: [1, 2, 3, 6, 7] },
            [Crops.Fig]: { months: [1, 2, 3] },
            [Crops.Muscadine]: { months: [1, 2, 3] },
            [Crops.Peach]: { months: [12, 1, 2], yieldFactor: 0.7 },
            [Crops.Plum]: { months: [12, 1, 2], yieldFactor: 0.8 },
            [Crops.Pear]: { months: [12, 1, 2], yieldFactor: 0.6 },
            [Crops.Quince]: { months: [12, 1, 2], yieldFactor: 0.6 },
            [Crops.Blueberry]: { months: [12, 1, 2] },
            [Crops.Asparagus]: { months: [12, 1], yieldFactor: 0.5 },
        },
        // No hard freeze: frost doesn't end any crop
        killingFrost: {
            [FrostTolerance.Tender]: null,
            [FrostTolerance.HalfHardy]: null,
            [FrostTolerance.Hardy]: null,
            [FrostTolerance.Overwinters]: null,
        },
        // Highs reach ~90°F by June on the coastal plain (as in Jacksonville and Savannah normals; estimate)
        heatStart: { month: 6, day: 1 },
        // Coastal plain soils are mostly sands and loamy sands, with heavier soils in bottomlands (estimate)
        soilMix: { [SoilType.Sand]: 0.6, [SoilType.Loam]: 0.3, [SoilType.Clay]: 0.1 },
        // Hot, wet conditions keep organic matter low (~0.8-2%); sands hold little P and K (estimates)
        soilBaselines: {
            [SoilType.Sand]: { moisture: 10, organicMatter: 0.8, phosphorus: 0.08, potassium: 0.3, ph: 5.2 },
            [SoilType.Loam]: { moisture: 22, organicMatter: 1.5, phosphorus: 0.15, potassium: 0.8, ph: 5.5 },
            [SoilType.Clay]: { moisture: 34, organicMatter: 2.0, phosphorus: 0.12, potassium: 1.2, ph: 5.6 },
        },
        raisedBed: { moisture: 26, organicMatter: 4, phosphorus: 0.35, potassium: 1.5, ph: 6.3 },
        // Warm soils mineralize organic matter faster (estimate: half again the northern rate)
        nitrogenPerOmPercent: 30,
        // And burn it off faster under cultivation (estimate)
        cultivatedOmLoss: 0.03,
        // Mild, wet winters with nothing to stop leaching through sand (estimates)
        winterLeaching: { [SoilType.Sand]: 0.8, [SoilType.Loam]: 0.5, [SoilType.Clay]: 0.25 },
        mineralRelease: {
            [SoilType.Sand]: { phosphorus: 0.03, potassium: 0.05 },
            [SoilType.Loam]: { phosphorus: 0.08, potassium: 0.2 },
            [SoilType.Clay]: { phosphorus: 0.06, potassium: 0.35 },
        },
        // Longer grazing and laying seasons; hogs are killed in December's first cold snap
        livestock: {
            [Livestock.Cow]: { placementMonthEarliest: 2, placementMonthLatest: 5, productionStart: { month: 3, day: 1 }, productionEnd: { month: 11, day: 30 } },
            [Livestock.Pigs]: { placementMonthEarliest: 2, placementMonthLatest: 4, productionStart: { month: 3, day: 1 }, productionEnd: { month: 12, day: 15 } },
            [Livestock.Chickens]: { placementMonthEarliest: 2, placementMonthLatest: 4, productionStart: { month: 2, day: 1 }, productionEnd: { month: 11, day: 30 } },
        },
        // Corn meal and grits, sweet potatoes, cowpeas, rice and dried peaches
        startingFood: [
            { type: Crops.Corn, amount: 650_000 },
            { type: Crops.SweetPotato, amount: 300_000 },
            { type: Crops.Cowpea, amount: 250_000 },
            { type: Crops.Rice, amount: 150_000 },
            { type: Crops.Peach, amount: 75_000 },
        ],
    },
}

// The homestead's region, set whenever one is created (like the grid scale in Scale.ts)
let current = Region.NewEngland

export const setRegion = (r: Region) => { current = r }
export const currentRegion = () => current
export const regionData = () => REGIONS[current]

export const cropAvailable = (crop: Crops) => regionData().crops.includes(crop)

// Months a crop can be planted here
export const plantingMonths = (crop: Crops) => {
    const months = regionData().cropInfo[crop]?.months
    if(months) return months
    const data = CropData[crop]
    return Array.from({ length: data.plantingMonthLatest - data.plantingMonthEarliest + 1 }, (_, i) => data.plantingMonthEarliest + i)
}

export const growthTime = (crop: Crops) => regionData().cropInfo[crop]?.growthTimeDays ?? CropData[crop].growthTimeDays

export const yieldFactor = (crop: Crops) => regionData().cropInfo[crop]?.yieldFactor ?? 1

// Livestock data with the region's timing
export const livestockData = (kind: Livestock): LivestockMetaData => ({ ...LivestockData[kind], ...regionData().livestock[kind] })
