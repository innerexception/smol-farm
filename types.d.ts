declare module '*.css'

interface PhaserResource {
    key:string
    resource: any
    type: string
    data?: any
}

interface CropMetaData {
    name:string
    caloriesPerPlant:number
    nitrogenRequired:number
    phosphorusRequired:number
    potassiumRequired:number
    soilType: import('./enum').SoilType
    companionCrops: import('./enum').Crops[]
    plantingMonthOptimum:number
    plantingMonthEarliest:number
    plantingMonthLatest:number
    growthTimeDays:number
    optimalFertilizer: import('./enum').Amendments
    plantSpacingInches:number
    phMin:number
    phMax:number
    frostTolerance: import('./enum').FrostTolerance
    perennial:boolean
    coolSeason:boolean
    nutrition: { kcal:number, protein:number, vitaminC:number, vitaminA:number } // per 100 g
}

interface AmendmentMetaData {
    name:string
    rate:string // typical application the effects below are based on
    // Change to a 1 sq ft square from one application, in the same units as Plot
    nitrogen:number
    phosphorus:number
    potassium:number
    ph:number
    moisture:number
    organicMatter:number // percentage points
}

interface Plot {
    soilType: import('./enum').SoilType
    moisture: number // volumetric water content, percent
    nitrogen: number // grams of plant-available N per season
    phosphorus: number // grams of plant-available elemental P per season
    potassium: number // grams of plant-available elemental K per season
    ph: number
    organicMatter: number // percent by weight in the top 6"
    cultivated: boolean // planted since the last spring, so it loses organic matter at the next one
    textureShift?: number // applications of clay (on sand) or sand (on clay) so far toward becoming loam
    cropId: string
    pastureId: string
}

interface CropInstance {
    id:string
    crop: import('./enum').Crops
    row:number // top corner of the footprint (lowest row and col)
    col:number
    size:number // footprint side length in plot squares
    plantCount:number
    growthDays:number // days since planting
    nextHarvestDay:number // growthDays at the next harvest; perennials move it a year on after each harvest
    // Grams the planting has drawn from its squares, up to its requirement
    nitrogenSupplied:number
    phosphorusSupplied:number
    potassiumSupplied:number
    expectedCalories:number
    yieldShare:number // expected yield as a share of full yield; companions can lift it above 1
    fieldId:string // the planting drag it came from
}

// One planting drag of a crop, labelled on the map until all its plantings are gone
interface Field {
    id:string
    crop: import('./enum').Crops
    centerRow:number // middle of its plantings' bounding box, in grid coordinates (continuous)
    centerCol:number
    rows:number // bounding box size in squares
    cols:number
    plantings:number // how many of its plantings remain
}

interface LivestockMetaData {
    name:string
    product:string
    sqFtPerAnimal:number
    productKgPerAnimal:number // per year
    forageDependence:number // 0-1
    placementMonthEarliest:number
    placementMonthLatest:number
    productionStart: { month:number, day:number }
    productionEnd: { month:number, day:number }
    slaughter:boolean // output arrives all at once at productionEnd instead of daily
    nutrition: { kcal:number, protein:number, vitaminC:number, vitaminA:number } // per 100 g
    manurePerAnimal: { nitrogen:number, phosphorus:number, potassium:number, organicMatterTons:number } // grams per full season
}

interface Pasture {
    id:string
    kind: import('./enum').Livestock
    row:number // top corner
    col:number
    rows:number
    cols:number
    animals:number
    grazingShare:number // share of the animals' needs the pasture covers; below 1 when smaller than they need
    forage:number // how well the pasture grass grows, 0-1, from its soil
    accrued:number // kcal of slaughter output built up this season
    daysProducing:number // days in this season's production window, for prorating manure
}

interface Homestead {
    mode: import('./enum').GameMode
    region: import('./enum').Region
    plotSizeInches:number // side of one grid square
    cash:number
    plots:Plot[][]
    plantings: Record<string, CropInstance> // keyed by id, referenced by Plot.cropId
    pastures: Record<string, Pasture> // keyed by id, referenced by Plot.pastureId
    fields: Record<string, Field> // keyed by id, referenced by CropInstance.fieldId
    day:number // day of the month, 1-indexed
    month:number
    year:number
    storage: {
        seeds: { type:import('./enum').Crops, amount:number }[]
        food: { type:import('./enum').Crops, amount:number }[] // amount in kcal
        products: { type:import('./enum').Livestock, amount:number }[] // animal products by animal, amount in kcal
    }
    family:number
}