export enum SceneNames {
    Loading='loading', Intro='intro', Main='main'
}

export enum Menu {
    Crops='crops', Amendments='amendments', Livestock='livestock'
}

export enum Livestock {
    Cow, Pigs, Chickens
}

export enum Region {
    NewEngland='newEngland', Midwest='midwest', Southeast='southeast'
}

export enum GameMode {
    HomeGarden='homeGarden', SmallHomestead='smallHomestead', FullHomestead='fullHomestead', WorkingFarm='workingFarm'
}

export enum Overlay {
    Soil='soil', Fertility='fertility', Moisture='moisture'
}

export enum ZoomLevel {
    Overview='overview', Detail='detail'
}

export enum Crops {
    // Native crops adopted from Wabanaki/Algonquian farmers (the "Three Sisters" and others)
    Corn,
    Squash,
    Pumpkin,
    BeanCommon,
    BeanLima,
    JerusalemArtichoke,
    Sunflower,
    Tobacco,
    Cranberry,
    Blueberry,
    Strawberry,
    Gourd,

    // Grains
    Wheat,
    Rye,
    Barley,
    Oats,
    Buckwheat,
    Millet,
    Flax,
    Hemp,

    // Legumes
    Pea,
    SnowPea,
    FieldPea,
    Lentil,
    BroadBean,

    // Root crops
    Potato,
    Onion,
    Garlic,
    Leek,
    Carrot,
    Parsnip,
    Turnip,
    Beet,
    Radish,
    Rutabaga,
    Horseradish,
    Salsify,
    Shallot,

    // Brassicas and greens
    Cabbage,
    Kale,
    Collards,
    Spinach,
    Lettuce,
    Endive,
    Chard,
    Mustard,
    Cress,
    Sorrel,
    Orach,

    // Other vegetables
    Cucumber,
    Celery,
    Asparagus,
    Artichoke,
    Rhubarb,
    Melon,
    Watermelon,
    Tomato,

    // Herbs
    Parsley,
    Thyme,
    Sage,
    Mint,
    Dill,
    Fennel,
    Coriander,
    Caraway,
    Chive,
    Savory,
    Marjoram,
    Hyssop,
    Lavender,
    Borage,
    Chamomile,
    Rosemary,
    Tansy,
    Comfrey,

    // Orchard and fruit
    Apple,
    Pear,
    Quince,
    Cherry,
    Plum,
    Peach,
    Grape,
    Currant,
    Gooseberry,
    Raspberry,

    // Dye and fodder crops
    Madder,
    Woad,
    Hay,
    Clover,
    Timothy,

    // Southern crops (see Regions.ts for where each grows)
    SweetPotato,
    Cowpea,
    Okra,
    Peanut,
    Rice,
    Sugarcane,
    Cotton,
    GuineaCorn,
    Orange,
    Fig,
    Muscadine,
    Pepper,
    Eggplant,
    Sesame
}

export enum Amendments {
    // Animal manures
    CowManure,
    HorseManure,
    SheepManure,
    SwineManure,
    PoultryManure,
    PigeonDung,
    NightSoil,

    // Fish and marine
    Fish,
    Alewife,
    Menhaden,
    Shellfish,
    ShellLime,
    Seaweed,
    Eelgrass,
    SaltMarshHay,
    HorseshoeCrab,

    // Mineral
    WoodAsh,
    Lime,
    Marl,
    Gypsum,
    Soot,
    Bone,
    Clay,
    Sand,
    Muck,
    SwampMud,

    // Plant matter and compost
    Compost,
    LeafMold,
    Straw,
    Hay,
    Sod,
    GreenManure,
    CloverGreenManure,
    BuckwheatGreenManure,
    Mulch,
    Peat,
    Sawdust,
    TanbarkWaste,

    // Other
    HairAndWool,
    HoofAndHorn,
    SlaughterhouseWaste,
    Urine
}

// How much cold a crop survives, which sets how late in the season it can still mature (see Season.ts).
// Hardy, half-hardy and tender follow the standard extension vegetable classes; Overwinters covers perennials, fruit,
// winter grains, garlic and biennials left in the ground through winter.
export enum FrostTolerance {
    Tender, // killed by the first light frost (32°F)
    HalfHardy, // survives light frost, killed around 28°F
    Hardy, // survives hard frost below 28°F, killed by the deep freeze of early winter
    Overwinters
}

export enum SoilType {
    Sand,Clay,Loam
}


// caloriesPerPlant: edible kcal per plant per harvest under good conditions (0 for herbs, fiber, dye, tobacco and fodder).
//   Derived from a good yield per acre spread over the plant's area: 1.5x the New England 5-year average yields in the
//   UMass New England Vegetable Management Guide (Table 19) where listed, otherwise typical good-farm yields
//   (dry grains and pulses ~50 bu/acre, flint corn 50 bu, orchards 5-15 t/acre). Trees are per mature tree per year.
// nitrogenRequired: grams of soil N a plant takes up over the season to reach caloriesPerPlant, including roots and residue.
//   Food crops: (total crop N uptake / harvested yield) x harvest per plant, using uptake ratios from Knott's Vegetable
//   Growers Handbook, extension cereal and pulse data, and estimates by analogy for crops without measurements.
//   Non-food crops: typical seasonal uptake per acre scaled to the plant's area. Legumes are net of the share they
//   fix from the air (pea and lentil ~70%, field pea ~74%, broad bean ~75%, clover ~72%, common and lima bean ~38%).
// phosphorusRequired, potassiumRequired: grams of elemental P and K taken up per plant over the season. Set from total
//   N uptake (before legume fixation) using P:N and K:N uptake ratios from Knott's Handbook whole-plant totals
//   (e.g. carrot .17/2.38, potato .14/1.31, tomato .12/1.56, pea .13/.47); other crops use the nearest measured group
//   or estimates (grains .18/.8, fruit .15/1.0, herbs and trees .15/1.2).
// frostTolerance: see FrostTolerance. Classes follow extension hardiness lists (e.g. Purdue); perennials and
//   overwintering crops are classed by habit.
// perennial: stays in the ground after harvest and bears again every year (fruit, perennial vegetables and herbs,
//   meadow grasses). Root crops of perennial plants (horseradish, Jerusalem artichoke, madder) are dug up, so they're not.
// coolSeason: a crop that fails in summer heat (bolting, poor set or disease), so where summers are hot it must mature
//   before the heat sets in (see Regions.ts). Peas, brassicas (except heat-tolerant collards), lettuce and spinach, root
//   crops, Irish potatoes, small grains and most leafy herbs.
// nutrition: per 100 g of the harvested product (dry for grains and pulses): kcal, protein (g), vitamin C (mg) and
//   vitamin A (ug RAE), approximate USDA FoodData Central values for the raw food. Zero for non-food crops.
// phMin, phMax: optimal soil pH range, from extension pH preference tables (cranberry per UMass Cranberry Station)
// plantingMonth*: 1-indexed (Jan = 1), for a New England climate. Other regions set their own months, growing times and
//   yields in Regions.ts.
// growthTimeDays: planting to first harvest (perennials, trees and bushes from a transplanted start)
// plantSpacingInches: distance between plants on a square grid, so each plant takes spacing^2 of ground (a 1 sq ft
//   square holds floor(144 / spacing^2) plants).
//   Close-sown crops use the spacing that gives a realistic stand, e.g. 2.4" for grains and grasses = 25 plants per sq ft
export const CropData:Record<Crops,CropMetaData> = {
    // Native crops
    [Crops.Corn]: {
        name: 'Corn', caloriesPerPlant: 960, nitrogenRequired: 5.3, phosphorusRequired: 0.68, potassiumRequired: 3.6, soilType: SoilType.Loam,
        companionCrops: [Crops.BeanCommon, Crops.Squash, Crops.Pumpkin],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 100, optimalFertilizer: Amendments.Alewife, plantSpacingInches: 36,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 365, protein: 9.4, vitaminC: 0, vitaminA: 11 }
    },
    [Crops.Squash]: {
        name: 'Squash', caloriesPerPlant: 810, nitrogenRequired: 7.1, phosphorusRequired: 1.1, potassiumRequired: 7.1, soilType: SoilType.Loam,
        companionCrops: [Crops.Corn, Crops.BeanCommon, Crops.Borage],
        plantingMonthOptimum: 6, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 100, optimalFertilizer: Amendments.HorseManure, plantSpacingInches: 48,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 45, protein: 1, vitaminC: 21, vitaminA: 532 }
    },
    [Crops.Pumpkin]: {
        name: 'Pumpkin', caloriesPerPlant: 1480, nitrogenRequired: 20, phosphorusRequired: 3.2, potassiumRequired: 20, soilType: SoilType.Loam,
        companionCrops: [Crops.Corn, Crops.BeanCommon],
        plantingMonthOptimum: 6, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 110, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 72,
        phMin: 5.5, phMax: 7.5, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 26, protein: 1, vitaminC: 9, vitaminA: 426 }
    },
    [Crops.BeanCommon]: {
        name: 'Common Bean', caloriesPerPlant: 9.8, nitrogenRequired: 0.11, phosphorusRequired: 0.016, potassiumRequired: 0.1, soilType: SoilType.Loam,
        companionCrops: [Crops.Corn, Crops.Squash, Crops.Potato, Crops.Carrot, Crops.Savory],
        plantingMonthOptimum: 6, plantingMonthEarliest: 5, plantingMonthLatest: 7,
        growthTimeDays: 90, optimalFertilizer: Amendments.WoodAsh, plantSpacingInches: 4,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 340, protein: 22, vitaminC: 4.5, vitaminA: 0 }
    },
    [Crops.BeanLima]: {
        name: 'Lima Bean', caloriesPerPlant: 18, nitrogenRequired: 0.2, phosphorusRequired: 0.03, potassiumRequired: 0.19, soilType: SoilType.Sand,
        companionCrops: [Crops.Corn, Crops.Squash],
        plantingMonthOptimum: 6, plantingMonthEarliest: 6, plantingMonthLatest: 6,
        growthTimeDays: 90, optimalFertilizer: Amendments.WoodAsh, plantSpacingInches: 6,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 340, protein: 21, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.JerusalemArtichoke]: {
        name: 'Jerusalem Artichoke', caloriesPerPlant: 340, nitrogenRequired: 2.3, phosphorusRequired: 0.33, potassiumRequired: 3.1, soilType: SoilType.Sand,
        companionCrops: [],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 150, optimalFertilizer: Amendments.Compost, plantSpacingInches: 18,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: false, coolSeason: false,
        nutrition: { kcal: 73, protein: 2, vitaminC: 4, vitaminA: 1 }
    },
    [Crops.Sunflower]: {
        name: 'Sunflower', caloriesPerPlant: 270, nitrogenRequired: 1.9, phosphorusRequired: 0.28, potassiumRequired: 2.2, soilType: SoilType.Loam,
        companionCrops: [Crops.Corn, Crops.Cucumber, Crops.Melon],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 90, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 18,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: false,
        nutrition: { kcal: 580, protein: 21, vitaminC: 1.4, vitaminA: 3 }
    },
    [Crops.Tobacco]: {
        name: 'Tobacco', caloriesPerPlant: 0, nitrogenRequired: 14, phosphorusRequired: 1.4, potassiumRequired: 20, soilType: SoilType.Sand,
        companionCrops: [],
        plantingMonthOptimum: 6, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 100, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 36,
        phMin: 5.5, phMax: 6.5, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Cranberry]: {
        name: 'Cranberry', caloriesPerPlant: 72, nitrogenRequired: 0.23, phosphorusRequired: 0.035, potassiumRequired: 0.23, soilType: SoilType.Sand,
        companionCrops: [Crops.Blueberry],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 1095, optimalFertilizer: Amendments.Sand, plantSpacingInches: 12,
        phMin: 4.0, phMax: 5.5, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 46, protein: 0.5, vitaminC: 14, vitaminA: 3 }
    },
    [Crops.Blueberry]: {
        name: 'Blueberry', caloriesPerPlant: 1190, nitrogenRequired: 13, phosphorusRequired: 1.9, potassiumRequired: 13, soilType: SoilType.Sand,
        companionCrops: [Crops.Cranberry, Crops.Strawberry],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 1095, optimalFertilizer: Amendments.Peat, plantSpacingInches: 60,
        phMin: 4.5, phMax: 5.5, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 57, protein: 0.7, vitaminC: 10, vitaminA: 3 }
    },
    [Crops.Strawberry]: {
        name: 'Strawberry', caloriesPerPlant: 40, nitrogenRequired: 1.2, phosphorusRequired: 0.19, potassiumRequired: 1.2, soilType: SoilType.Loam,
        companionCrops: [Crops.BeanCommon, Crops.Spinach, Crops.Lettuce, Crops.Borage, Crops.Thyme],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 400, optimalFertilizer: Amendments.Straw, plantSpacingInches: 12,
        phMin: 5.5, phMax: 6.5, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: true,
        nutrition: { kcal: 32, protein: 0.7, vitaminC: 59, vitaminA: 1 }
    },
    [Crops.Gourd]: {
        name: 'Gourd', caloriesPerPlant: 0, nitrogenRequired: 20, phosphorusRequired: 3.2, potassiumRequired: 20, soilType: SoilType.Loam,
        companionCrops: [Crops.Corn, Crops.BeanCommon],
        plantingMonthOptimum: 6, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 120, optimalFertilizer: Amendments.HorseManure, plantSpacingInches: 48,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },

    // Grains
    [Crops.Wheat]: {
        name: 'Winter Wheat', caloriesPerPlant: 4.2, nitrogenRequired: 0.037, phosphorusRequired: 0.0067, potassiumRequired: 0.03, soilType: SoilType.Clay,
        companionCrops: [Crops.Clover],
        plantingMonthOptimum: 9, plantingMonthEarliest: 9, plantingMonthLatest: 10,
        growthTimeDays: 300, optimalFertilizer: Amendments.Marl, plantSpacingInches: 2.4,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: false, coolSeason: true,
        nutrition: { kcal: 340, protein: 13, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Rye]: {
        name: 'Winter Rye', caloriesPerPlant: 4, nitrogenRequired: 0.035, phosphorusRequired: 0.0064, potassiumRequired: 0.028, soilType: SoilType.Sand,
        companionCrops: [Crops.Clover],
        plantingMonthOptimum: 9, plantingMonthEarliest: 8, plantingMonthLatest: 10,
        growthTimeDays: 290, optimalFertilizer: Amendments.WoodAsh, plantSpacingInches: 2.4,
        phMin: 5.0, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: false, coolSeason: true,
        nutrition: { kcal: 340, protein: 10, vitaminC: 0, vitaminA: 1 }
    },
    [Crops.Barley]: {
        name: 'Barley', caloriesPerPlant: 3.4, nitrogenRequired: 0.029, phosphorusRequired: 0.0052, potassiumRequired: 0.023, soilType: SoilType.Loam,
        companionCrops: [Crops.Clover, Crops.FieldPea],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 80, optimalFertilizer: Amendments.Lime, plantSpacingInches: 2.4,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 340, protein: 12, vitaminC: 0, vitaminA: 1 }
    },
    [Crops.Oats]: {
        name: 'Oats', caloriesPerPlant: 3.6, nitrogenRequired: 0.03, phosphorusRequired: 0.0053, potassiumRequired: 0.024, soilType: SoilType.Clay,
        companionCrops: [Crops.Clover, Crops.Pea, Crops.FieldPea],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 90, optimalFertilizer: Amendments.Sod, plantSpacingInches: 2.4,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 390, protein: 17, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Buckwheat]: {
        name: 'Buckwheat', caloriesPerPlant: 6, nitrogenRequired: 0.052, phosphorusRequired: 0.0094, potassiumRequired: 0.042, soilType: SoilType.Sand,
        companionCrops: [],
        plantingMonthOptimum: 6, plantingMonthEarliest: 6, plantingMonthLatest: 7,
        growthTimeDays: 75, optimalFertilizer: Amendments.WoodAsh, plantSpacingInches: 4,
        phMin: 5.0, phMax: 7.0, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 343, protein: 13, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Millet]: {
        name: 'Millet', caloriesPerPlant: 3.1, nitrogenRequired: 0.025, phosphorusRequired: 0.0044, potassiumRequired: 0.02, soilType: SoilType.Sand,
        companionCrops: [],
        plantingMonthOptimum: 6, plantingMonthEarliest: 5, plantingMonthLatest: 7,
        growthTimeDays: 80, optimalFertilizer: Amendments.PoultryManure, plantSpacingInches: 2.4,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 378, protein: 11, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Flax]: {
        name: 'Flax', caloriesPerPlant: 0, nitrogenRequired: 0.0081, phosphorusRequired: 0.0016, potassiumRequired: 0.0081, soilType: SoilType.Loam,
        companionCrops: [Crops.Potato, Crops.Carrot],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 100, optimalFertilizer: Amendments.WoodAsh, plantSpacingInches: 1.5,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Hemp]: {
        name: 'Hemp', caloriesPerPlant: 0, nitrogenRequired: 0.17, phosphorusRequired: 0.035, potassiumRequired: 0.17, soilType: SoilType.Loam,
        companionCrops: [],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 110, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 4,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },

    // Legumes
    [Crops.Pea]: {
        name: 'Pea', caloriesPerPlant: 9.4, nitrogenRequired: 0.05, phosphorusRequired: 0.022, potassiumRequired: 0.078, soilType: SoilType.Loam,
        companionCrops: [Crops.Carrot, Crops.Turnip, Crops.Radish, Crops.Cucumber, Crops.Corn],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 5,
        growthTimeDays: 90, optimalFertilizer: Amendments.WoodAsh, plantSpacingInches: 4,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 340, protein: 24, vitaminC: 1.8, vitaminA: 7 }
    },
    [Crops.SnowPea]: {
        name: 'Snow Pea', caloriesPerPlant: 1.5, nitrogenRequired: 0.018, phosphorusRequired: 0.0079, potassiumRequired: 0.029, soilType: SoilType.Loam,
        companionCrops: [Crops.Carrot, Crops.Radish, Crops.Lettuce, Crops.Cucumber],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 5,
        growthTimeDays: 65, optimalFertilizer: Amendments.WoodAsh, plantSpacingInches: 4,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 42, protein: 2.8, vitaminC: 60, vitaminA: 54 }
    },
    [Crops.FieldPea]: {
        name: 'Field Pea', caloriesPerPlant: 9.4, nitrogenRequired: 0.043, phosphorusRequired: 0.022, potassiumRequired: 0.078, soilType: SoilType.Loam,
        companionCrops: [Crops.Oats, Crops.Barley],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 95, optimalFertilizer: Amendments.Lime, plantSpacingInches: 4,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 340, protein: 24, vitaminC: 1.8, vitaminA: 7 }
    },
    [Crops.Lentil]: {
        name: 'Lentil', caloriesPerPlant: 6.1, nitrogenRequired: 0.031, phosphorusRequired: 0.014, potassiumRequired: 0.049, soilType: SoilType.Loam,
        companionCrops: [Crops.Oats],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 100, optimalFertilizer: Amendments.Lime, plantSpacingInches: 4,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 350, protein: 25, vitaminC: 4.5, vitaminA: 2 }
    },
    [Crops.BroadBean]: {
        name: 'Broad Bean', caloriesPerPlant: 22, nitrogenRequired: 0.11, phosphorusRequired: 0.055, potassiumRequired: 0.2, soilType: SoilType.Clay,
        companionCrops: [Crops.Potato, Crops.Corn, Crops.Spinach],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 5,
        growthTimeDays: 100, optimalFertilizer: Amendments.Compost, plantSpacingInches: 6,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 340, protein: 26, vitaminC: 1.4, vitaminA: 3 }
    },

    // Root crops
    [Crops.Potato]: {
        name: 'Potato', caloriesPerPlant: 380, nitrogenRequired: 2.6, phosphorusRequired: 0.36, potassiumRequired: 3.4, soilType: SoilType.Sand,
        companionCrops: [Crops.BeanCommon, Crops.BroadBean, Crops.Cabbage, Crops.Corn, Crops.Horseradish],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 110, optimalFertilizer: Amendments.Seaweed, plantSpacingInches: 12,
        phMin: 4.8, phMax: 6.5, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 77, protein: 2, vitaminC: 20, vitaminA: 0 }
    },
    [Crops.Onion]: {
        name: 'Onion', caloriesPerPlant: 5.8, nitrogenRequired: 0.052, phosphorusRequired: 0.0089, potassiumRequired: 0.056, soilType: SoilType.Loam,
        companionCrops: [Crops.Carrot, Crops.Beet, Crops.Lettuce, Crops.Cabbage],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 5,
        growthTimeDays: 120, optimalFertilizer: Amendments.PoultryManure, plantSpacingInches: 4,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 40, protein: 1.1, vitaminC: 7.4, vitaminA: 0 }
    },
    [Crops.Garlic]: {
        name: 'Garlic', caloriesPerPlant: 13, nitrogenRequired: 0.1, phosphorusRequired: 0.018, potassiumRequired: 0.11, soilType: SoilType.Loam,
        companionCrops: [Crops.Beet, Crops.Carrot, Crops.Lettuce, Crops.Peach, Crops.Raspberry],
        plantingMonthOptimum: 10, plantingMonthEarliest: 9, plantingMonthLatest: 11,
        growthTimeDays: 240, optimalFertilizer: Amendments.Compost, plantSpacingInches: 6,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.Overwinters, perennial: false, coolSeason: true,
        nutrition: { kcal: 149, protein: 6.4, vitaminC: 31, vitaminA: 0 }
    },
    [Crops.Leek]: {
        name: 'Leek', caloriesPerPlant: 32, nitrogenRequired: 0.2, phosphorusRequired: 0.033, potassiumRequired: 0.21, soilType: SoilType.Loam,
        companionCrops: [Crops.Carrot, Crops.Celery, Crops.Onion],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 5,
        growthTimeDays: 140, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 6,
        phMin: 6.0, phMax: 8.0, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 61, protein: 1.5, vitaminC: 12, vitaminA: 83 }
    },
    [Crops.Carrot]: {
        name: 'Carrot', caloriesPerPlant: 4.5, nitrogenRequired: 0.032, phosphorusRequired: 0.0054, potassiumRequired: 0.076, soilType: SoilType.Sand,
        companionCrops: [Crops.Onion, Crops.Leek, Crops.Pea, Crops.Lettuce, Crops.Rosemary, Crops.Sage],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 7,
        growthTimeDays: 75, optimalFertilizer: Amendments.LeafMold, plantSpacingInches: 3,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 41, protein: 0.9, vitaminC: 6, vitaminA: 835 }
    },
    [Crops.Parsnip]: {
        name: 'Parsnip', caloriesPerPlant: 13, nitrogenRequired: 0.052, phosphorusRequired: 0.0088, potassiumRequired: 0.12, soilType: SoilType.Sand,
        companionCrops: [Crops.Radish, Crops.Onion, Crops.Pea],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 130, optimalFertilizer: Amendments.Compost, plantSpacingInches: 4,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: false, coolSeason: true,
        nutrition: { kcal: 75, protein: 1.2, vitaminC: 17, vitaminA: 0 }
    },
    [Crops.Turnip]: {
        name: 'Turnip', caloriesPerPlant: 3.9, nitrogenRequired: 0.049, phosphorusRequired: 0.0073, potassiumRequired: 0.073, soilType: SoilType.Loam,
        companionCrops: [Crops.Pea],
        plantingMonthOptimum: 7, plantingMonthEarliest: 4, plantingMonthLatest: 8,
        growthTimeDays: 60, optimalFertilizer: Amendments.Bone, plantSpacingInches: 4,
        phMin: 5.5, phMax: 6.8, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 28, protein: 0.9, vitaminC: 21, vitaminA: 0 }
    },
    [Crops.Beet]: {
        name: 'Beet', caloriesPerPlant: 4.6, nitrogenRequired: 0.043, phosphorusRequired: 0.0064, potassiumRequired: 0.086, soilType: SoilType.Loam,
        companionCrops: [Crops.Onion, Crops.Cabbage, Crops.Lettuce],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 7,
        growthTimeDays: 60, optimalFertilizer: Amendments.Seaweed, plantSpacingInches: 4,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 43, protein: 1.6, vitaminC: 4.9, vitaminA: 2 }
    },
    [Crops.Radish]: {
        name: 'Radish', caloriesPerPlant: 1, nitrogenRequired: 0.019, phosphorusRequired: 0.0028, potassiumRequired: 0.028, soilType: SoilType.Sand,
        companionCrops: [Crops.Pea, Crops.Lettuce, Crops.Cucumber, Crops.Carrot],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 9,
        growthTimeDays: 25, optimalFertilizer: Amendments.Compost, plantSpacingInches: 3,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 16, protein: 0.7, vitaminC: 15, vitaminA: 0 }
    },
    [Crops.Rutabaga]: {
        name: 'Rutabaga', caloriesPerPlant: 120, nitrogenRequired: 1.1, phosphorusRequired: 0.17, potassiumRequired: 1.7, soilType: SoilType.Clay,
        companionCrops: [Crops.Pea, Crops.Onion],
        plantingMonthOptimum: 6, plantingMonthEarliest: 6, plantingMonthLatest: 7,
        growthTimeDays: 100, optimalFertilizer: Amendments.Bone, plantSpacingInches: 8,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 37, protein: 1.1, vitaminC: 25, vitaminA: 0 }
    },
    [Crops.Horseradish]: {
        name: 'Horseradish', caloriesPerPlant: 160, nitrogenRequired: 1.3, phosphorusRequired: 0.2, potassiumRequired: 2, soilType: SoilType.Loam,
        companionCrops: [Crops.Potato],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 180, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 24,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: false, coolSeason: true,
        nutrition: { kcal: 48, protein: 1.2, vitaminC: 25, vitaminA: 0 }
    },
    [Crops.Salsify]: {
        name: 'Salsify', caloriesPerPlant: 5.3, nitrogenRequired: 0.019, phosphorusRequired: 0.0033, potassiumRequired: 0.046, soilType: SoilType.Sand,
        companionCrops: [Crops.Carrot, Crops.Onion],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 130, optimalFertilizer: Amendments.Sand, plantSpacingInches: 3,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.Overwinters, perennial: false, coolSeason: true,
        nutrition: { kcal: 82, protein: 3.3, vitaminC: 8, vitaminA: 0 }
    },
    [Crops.Shallot]: {
        name: 'Shallot', caloriesPerPlant: 22, nitrogenRequired: 0.11, phosphorusRequired: 0.019, potassiumRequired: 0.12, soilType: SoilType.Loam,
        companionCrops: [Crops.Carrot, Crops.Beet],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 5,
        growthTimeDays: 100, optimalFertilizer: Amendments.Compost, plantSpacingInches: 6,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 72, protein: 2.5, vitaminC: 8, vitaminA: 1 }
    },

    // Brassicas and greens
    [Crops.Cabbage]: {
        name: 'Cabbage', caloriesPerPlant: 110, nitrogenRequired: 1.8, phosphorusRequired: 0.16, potassiumRequired: 1.9, soilType: SoilType.Clay,
        companionCrops: [Crops.Onion, Crops.Potato, Crops.Celery, Crops.Dill, Crops.Sage, Crops.Thyme, Crops.Mint],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 7,
        growthTimeDays: 90, optimalFertilizer: Amendments.SwineManure, plantSpacingInches: 18,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 25, protein: 1.3, vitaminC: 37, vitaminA: 5 }
    },
    [Crops.Kale]: {
        name: 'Kale', caloriesPerPlant: 130, nitrogenRequired: 2.4, phosphorusRequired: 0.21, potassiumRequired: 2.6, soilType: SoilType.Loam,
        companionCrops: [Crops.Beet, Crops.Celery, Crops.Onion, Crops.Dill],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 8,
        growthTimeDays: 60, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 18,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 49, protein: 4.3, vitaminC: 120, vitaminA: 241 }
    },
    [Crops.Collards]: {
        name: 'Collards', caloriesPerPlant: 85, nitrogenRequired: 2.4, phosphorusRequired: 0.22, potassiumRequired: 2.6, soilType: SoilType.Loam,
        companionCrops: [Crops.Dill, Crops.Onion, Crops.Thyme],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 8,
        growthTimeDays: 75, optimalFertilizer: Amendments.PoultryManure, plantSpacingInches: 18,
        phMin: 6.5, phMax: 7.5, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: false,
        nutrition: { kcal: 32, protein: 3, vitaminC: 35, vitaminA: 251 }
    },
    [Crops.Spinach]: {
        name: 'Spinach', caloriesPerPlant: 1.5, nitrogenRequired: 0.033, phosphorusRequired: 0.0039, potassiumRequired: 0.033, soilType: SoilType.Loam,
        companionCrops: [Crops.Strawberry, Crops.Pea, Crops.Radish],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 9,
        growthTimeDays: 45, optimalFertilizer: Amendments.PoultryManure, plantSpacingInches: 4,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 23, protein: 2.9, vitaminC: 28, vitaminA: 469 }
    },
    [Crops.Lettuce]: {
        name: 'Lettuce', caloriesPerPlant: 21, nitrogenRequired: 0.38, phosphorusRequired: 0.049, potassiumRequired: 0.68, soilType: SoilType.Loam,
        companionCrops: [Crops.Carrot, Crops.Radish, Crops.Strawberry, Crops.Onion],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 8,
        growthTimeDays: 50, optimalFertilizer: Amendments.HorseManure, plantSpacingInches: 10,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 15, protein: 1.4, vitaminC: 9, vitaminA: 370 }
    },
    [Crops.Endive]: {
        name: 'Endive', caloriesPerPlant: 21, nitrogenRequired: 0.33, phosphorusRequired: 0.043, potassiumRequired: 0.6, soilType: SoilType.Loam,
        companionCrops: [Crops.Lettuce, Crops.Radish],
        plantingMonthOptimum: 6, plantingMonthEarliest: 4, plantingMonthLatest: 8,
        growthTimeDays: 85, optimalFertilizer: Amendments.Compost, plantSpacingInches: 10,
        phMin: 5.8, phMax: 7.0, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 17, protein: 1.3, vitaminC: 6.5, vitaminA: 108 }
    },
    [Crops.Chard]: {
        name: 'Swiss Chard', caloriesPerPlant: 30, nitrogenRequired: 0.71, phosphorusRequired: 0.11, potassiumRequired: 1.4, soilType: SoilType.Loam,
        companionCrops: [Crops.Onion, Crops.BeanCommon, Crops.Cabbage],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 7,
        growthTimeDays: 55, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 10,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: false,
        nutrition: { kcal: 19, protein: 1.8, vitaminC: 30, vitaminA: 306 }
    },
    [Crops.Mustard]: {
        name: 'Mustard', caloriesPerPlant: 7, nitrogenRequired: 0.13, phosphorusRequired: 0.012, potassiumRequired: 0.14, soilType: SoilType.Loam,
        companionCrops: [Crops.Cabbage, Crops.BeanCommon],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 9,
        growthTimeDays: 40, optimalFertilizer: Amendments.Compost, plantSpacingInches: 6,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 27, protein: 2.9, vitaminC: 70, vitaminA: 151 }
    },
    [Crops.Cress]: {
        name: 'Cress', caloriesPerPlant: 1.2, nitrogenRequired: 0.019, phosphorusRequired: 0.0017, potassiumRequired: 0.021, soilType: SoilType.Loam,
        companionCrops: [Crops.Radish, Crops.Lettuce],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 9,
        growthTimeDays: 15, optimalFertilizer: Amendments.Muck, plantSpacingInches: 3,
        phMin: 6.0, phMax: 8.0, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 32, protein: 2.6, vitaminC: 69, vitaminA: 346 }
    },
    [Crops.Sorrel]: {
        name: 'Sorrel', caloriesPerPlant: 18, nitrogenRequired: 0.33, phosphorusRequired: 0.043, potassiumRequired: 0.59, soilType: SoilType.Clay,
        companionCrops: [Crops.Strawberry],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 60, optimalFertilizer: Amendments.Compost, plantSpacingInches: 12,
        phMin: 5.0, phMax: 6.5, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: true,
        nutrition: { kcal: 22, protein: 2, vitaminC: 48, vitaminA: 200 }
    },
    [Crops.Orach]: {
        name: 'Orach', caloriesPerPlant: 17, nitrogenRequired: 0.34, phosphorusRequired: 0.041, potassiumRequired: 0.34, soilType: SoilType.Loam,
        companionCrops: [Crops.Lettuce, Crops.Radish],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 45, optimalFertilizer: Amendments.Compost, plantSpacingInches: 12,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 20, protein: 2, vitaminC: 30, vitaminA: 200 }
    },

    // Other vegetables
    [Crops.Cucumber]: {
        name: 'Cucumber', caloriesPerPlant: 78, nitrogenRequired: 1.7, phosphorusRequired: 0.27, potassiumRequired: 1.7, soilType: SoilType.Loam,
        companionCrops: [Crops.BeanCommon, Crops.Corn, Crops.Pea, Crops.Radish, Crops.Sunflower, Crops.Dill],
        plantingMonthOptimum: 6, plantingMonthEarliest: 5, plantingMonthLatest: 7,
        growthTimeDays: 60, optimalFertilizer: Amendments.HorseManure, plantSpacingInches: 24,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 15, protein: 0.7, vitaminC: 2.8, vitaminA: 5 }
    },
    [Crops.Celery]: {
        name: 'Celery', caloriesPerPlant: 11, nitrogenRequired: 0.13, phosphorusRequired: 0.035, potassiumRequired: 0.3, soilType: SoilType.Clay,
        companionCrops: [Crops.Leek, Crops.Cabbage, Crops.Tomato],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 120, optimalFertilizer: Amendments.Muck, plantSpacingInches: 6,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 16, protein: 0.7, vitaminC: 3, vitaminA: 22 }
    },
    [Crops.Asparagus]: {
        name: 'Asparagus', caloriesPerPlant: 9.3, nitrogenRequired: 1.5, phosphorusRequired: 0.23, potassiumRequired: 1.8, soilType: SoilType.Sand,
        companionCrops: [Crops.Tomato, Crops.Parsley],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 730, optimalFertilizer: Amendments.Seaweed, plantSpacingInches: 18,
        phMin: 6.5, phMax: 7.5, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 20, protein: 2.2, vitaminC: 5.6, vitaminA: 38 }
    },
    [Crops.Artichoke]: {
        name: 'Globe Artichoke', caloriesPerPlant: 630, nitrogenRequired: 27, phosphorusRequired: 4, potassiumRequired: 32, soilType: SoilType.Loam,
        companionCrops: [Crops.Sunflower],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 150, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 48,
        phMin: 6.5, phMax: 7.5, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: false,
        nutrition: { kcal: 47, protein: 3.3, vitaminC: 12, vitaminA: 1 }
    },
    [Crops.Rhubarb]: {
        name: 'Rhubarb', caloriesPerPlant: 390, nitrogenRequired: 14, phosphorusRequired: 2.1, potassiumRequired: 17, soilType: SoilType.Loam,
        companionCrops: [Crops.Cabbage, Crops.Kale],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 400, optimalFertilizer: Amendments.HorseManure, plantSpacingInches: 36,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 21, protein: 0.9, vitaminC: 8, vitaminA: 5 }
    },
    [Crops.Melon]: {
        name: 'Muskmelon', caloriesPerPlant: 340, nitrogenRequired: 6.9, phosphorusRequired: 1.1, potassiumRequired: 6.9, soilType: SoilType.Sand,
        companionCrops: [Crops.Corn, Crops.Radish, Crops.Sunflower],
        plantingMonthOptimum: 6, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 85, optimalFertilizer: Amendments.PigeonDung, plantSpacingInches: 36,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 34, protein: 0.8, vitaminC: 37, vitaminA: 169 }
    },
    [Crops.Watermelon]: {
        name: 'Watermelon', caloriesPerPlant: 1340, nitrogenRequired: 7.6, phosphorusRequired: 1.2, potassiumRequired: 7.6, soilType: SoilType.Sand,
        companionCrops: [Crops.Corn, Crops.Radish],
        plantingMonthOptimum: 6, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 90, optimalFertilizer: Amendments.PoultryManure, plantSpacingInches: 60,
        phMin: 5.5, phMax: 6.5, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 30, protein: 0.6, vitaminC: 8, vitaminA: 28 }
    },
    [Crops.Tomato]: {
        name: 'Tomato', caloriesPerPlant: 100, nitrogenRequired: 1.7, phosphorusRequired: 0.2, potassiumRequired: 2.6, soilType: SoilType.Loam,
        companionCrops: [Crops.Asparagus, Crops.Parsley, Crops.Borage, Crops.Carrot, Crops.Onion],
        plantingMonthOptimum: 6, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 75, optimalFertilizer: Amendments.Compost, plantSpacingInches: 24,
        phMin: 5.5, phMax: 7.5, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 18, protein: 0.9, vitaminC: 14, vitaminA: 42 }
    },

    // Herbs
    [Crops.Parsley]: {
        name: 'Parsley', caloriesPerPlant: 0, nitrogenRequired: 1, phosphorusRequired: 0.16, potassiumRequired: 1.2, soilType: SoilType.Loam,
        companionCrops: [Crops.Tomato, Crops.Asparagus, Crops.Carrot],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 75, optimalFertilizer: Amendments.Compost, plantSpacingInches: 8,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Hardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Thyme]: {
        name: 'Thyme', caloriesPerPlant: 0, nitrogenRequired: 0.62, phosphorusRequired: 0.094, potassiumRequired: 0.75, soilType: SoilType.Sand,
        companionCrops: [Crops.Cabbage, Crops.Strawberry],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 90, optimalFertilizer: Amendments.Lime, plantSpacingInches: 12,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Sage]: {
        name: 'Sage', caloriesPerPlant: 0, nitrogenRequired: 1.4, phosphorusRequired: 0.21, potassiumRequired: 1.7, soilType: SoilType.Sand,
        companionCrops: [Crops.Cabbage, Crops.Carrot, Crops.Rosemary],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 90, optimalFertilizer: Amendments.Lime, plantSpacingInches: 18,
        phMin: 5.5, phMax: 6.5, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Mint]: {
        name: 'Mint', caloriesPerPlant: 0, nitrogenRequired: 2.8, phosphorusRequired: 0.42, potassiumRequired: 3.4, soilType: SoilType.Clay,
        companionCrops: [Crops.Cabbage, Crops.Tomato],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 60, optimalFertilizer: Amendments.LeafMold, plantSpacingInches: 18,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Dill]: {
        name: 'Dill', caloriesPerPlant: 0, nitrogenRequired: 0.83, phosphorusRequired: 0.12, potassiumRequired: 1, soilType: SoilType.Loam,
        companionCrops: [Crops.Cabbage, Crops.Cucumber, Crops.Lettuce],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 7,
        growthTimeDays: 50, optimalFertilizer: Amendments.Compost, plantSpacingInches: 12,
        phMin: 5.5, phMax: 6.7, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Fennel]: {
        name: 'Fennel', caloriesPerPlant: 0, nitrogenRequired: 1, phosphorusRequired: 0.16, potassiumRequired: 1.2, soilType: SoilType.Loam,
        companionCrops: [],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 80, optimalFertilizer: Amendments.Compost, plantSpacingInches: 12,
        phMin: 6.0, phMax: 6.7, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Coriander]: {
        name: 'Coriander', caloriesPerPlant: 0, nitrogenRequired: 0.21, phosphorusRequired: 0.031, potassiumRequired: 0.25, soilType: SoilType.Loam,
        companionCrops: [Crops.Cabbage, Crops.Pea],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 7,
        growthTimeDays: 90, optimalFertilizer: Amendments.Compost, plantSpacingInches: 6,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Caraway]: {
        name: 'Caraway', caloriesPerPlant: 0, nitrogenRequired: 0.83, phosphorusRequired: 0.12, potassiumRequired: 1, soilType: SoilType.Loam,
        companionCrops: [Crops.Pea],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 400, optimalFertilizer: Amendments.Compost, plantSpacingInches: 8,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: false, coolSeason: true,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Chive]: {
        name: 'Chive', caloriesPerPlant: 0, nitrogenRequired: 0.83, phosphorusRequired: 0.14, potassiumRequired: 0.89, soilType: SoilType.Loam,
        companionCrops: [Crops.Carrot, Crops.Tomato, Crops.Apple],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 60, optimalFertilizer: Amendments.Compost, plantSpacingInches: 8,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Savory]: {
        name: 'Summer Savory', caloriesPerPlant: 0, nitrogenRequired: 0.62, phosphorusRequired: 0.094, potassiumRequired: 0.75, soilType: SoilType.Sand,
        companionCrops: [Crops.BeanCommon, Crops.Onion],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 60, optimalFertilizer: Amendments.Lime, plantSpacingInches: 8,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Marjoram]: {
        name: 'Marjoram', caloriesPerPlant: 0, nitrogenRequired: 0.62, phosphorusRequired: 0.094, potassiumRequired: 0.75, soilType: SoilType.Sand,
        companionCrops: [Crops.Cabbage],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 70, optimalFertilizer: Amendments.Lime, plantSpacingInches: 10,
        phMin: 6.0, phMax: 8.0, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Hyssop]: {
        name: 'Hyssop', caloriesPerPlant: 0, nitrogenRequired: 0.62, phosphorusRequired: 0.094, potassiumRequired: 0.75, soilType: SoilType.Sand,
        companionCrops: [Crops.Cabbage, Crops.Grape],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 85, optimalFertilizer: Amendments.Lime, plantSpacingInches: 12,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Lavender]: {
        name: 'Lavender', caloriesPerPlant: 0, nitrogenRequired: 1.2, phosphorusRequired: 0.18, potassiumRequired: 1.4, soilType: SoilType.Sand,
        companionCrops: [Crops.Rosemary, Crops.Thyme],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 400, optimalFertilizer: Amendments.Lime, plantSpacingInches: 18,
        phMin: 6.5, phMax: 7.5, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Borage]: {
        name: 'Borage', caloriesPerPlant: 0, nitrogenRequired: 1.9, phosphorusRequired: 0.28, potassiumRequired: 2.2, soilType: SoilType.Loam,
        companionCrops: [Crops.Strawberry, Crops.Tomato, Crops.Squash],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 55, optimalFertilizer: Amendments.Compost, plantSpacingInches: 18,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Chamomile]: {
        name: 'Chamomile', caloriesPerPlant: 0, nitrogenRequired: 0.62, phosphorusRequired: 0.094, potassiumRequired: 0.75, soilType: SoilType.Sand,
        companionCrops: [Crops.Cabbage, Crops.Onion],
        plantingMonthOptimum: 5, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 60, optimalFertilizer: Amendments.Sand, plantSpacingInches: 8,
        phMin: 5.6, phMax: 7.5, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: true,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Rosemary]: {
        name: 'Rosemary', caloriesPerPlant: 0, nitrogenRequired: 2.1, phosphorusRequired: 0.31, potassiumRequired: 2.5, soilType: SoilType.Sand,
        companionCrops: [Crops.Sage, Crops.Carrot, Crops.Cabbage, Crops.BeanCommon],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 90, optimalFertilizer: Amendments.Lime, plantSpacingInches: 24,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.HalfHardy, perennial: false, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Tansy]: {
        name: 'Tansy', caloriesPerPlant: 0, nitrogenRequired: 3.3, phosphorusRequired: 0.5, potassiumRequired: 4, soilType: SoilType.Loam,
        companionCrops: [Crops.Raspberry, Crops.Peach, Crops.Potato],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 90, optimalFertilizer: Amendments.Compost, plantSpacingInches: 24,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Comfrey]: {
        name: 'Comfrey', caloriesPerPlant: 0, nitrogenRequired: 19, phosphorusRequired: 2.8, potassiumRequired: 22, soilType: SoilType.Clay,
        companionCrops: [Crops.Apple, Crops.Currant],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 6,
        growthTimeDays: 90, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 36,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },

    // Orchard and fruit
    [Crops.Apple]: {
        name: 'Apple', caloriesPerPlant: 146200, nitrogenRequired: 478, phosphorusRequired: 72, potassiumRequired: 574, soilType: SoilType.Loam,
        companionCrops: [Crops.Chive, Crops.Comfrey, Crops.Clover],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 5,
        growthTimeDays: 1825, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 360,
        phMin: 5.5, phMax: 6.5, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 52, protein: 0.3, vitaminC: 4.6, vitaminA: 3 }
    },
    [Crops.Pear]: {
        name: 'Pear', caloriesPerPlant: 57000, nitrogenRequired: 200, phosphorusRequired: 30, potassiumRequired: 240, soilType: SoilType.Clay,
        companionCrops: [Crops.Clover, Crops.Comfrey],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 5,
        growthTimeDays: 2190, optimalFertilizer: Amendments.Compost, plantSpacingInches: 240,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 57, protein: 0.4, vitaminC: 4.3, vitaminA: 1 }
    },
    [Crops.Quince]: {
        name: 'Quince', caloriesPerPlant: 20000, nitrogenRequired: 70, phosphorusRequired: 11, potassiumRequired: 84, soilType: SoilType.Clay,
        companionCrops: [Crops.Clover],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 5,
        growthTimeDays: 1460, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 180,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 57, protein: 0.4, vitaminC: 15, vitaminA: 2 }
    },
    [Crops.Cherry]: {
        name: 'Cherry', caloriesPerPlant: 26200, nitrogenRequired: 416, phosphorusRequired: 62, potassiumRequired: 499, soilType: SoilType.Loam,
        companionCrops: [Crops.Chive, Crops.Clover],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 5,
        growthTimeDays: 1460, optimalFertilizer: Amendments.Lime, plantSpacingInches: 240,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 63, protein: 1.1, vitaminC: 7, vitaminA: 3 }
    },
    [Crops.Plum]: {
        name: 'Plum', caloriesPerPlant: 18600, nitrogenRequired: 243, phosphorusRequired: 36, potassiumRequired: 291, soilType: SoilType.Clay,
        companionCrops: [Crops.Clover],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 5,
        growthTimeDays: 1460, optimalFertilizer: Amendments.Lime, plantSpacingInches: 216,
        phMin: 6.0, phMax: 8.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 46, protein: 0.7, vitaminC: 9.5, vitaminA: 17 }
    },
    [Crops.Peach]: {
        name: 'Peach', caloriesPerPlant: 19700, nitrogenRequired: 253, phosphorusRequired: 38, potassiumRequired: 303, soilType: SoilType.Sand,
        companionCrops: [Crops.Garlic, Crops.Tansy],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 1095, optimalFertilizer: Amendments.WoodAsh, plantSpacingInches: 216,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 39, protein: 0.9, vitaminC: 6.6, vitaminA: 16 }
    },
    [Crops.Grape]: {
        name: 'Grape', caloriesPerPlant: 3680, nitrogenRequired: 32, phosphorusRequired: 4.8, potassiumRequired: 32, soilType: SoilType.Sand,
        companionCrops: [Crops.Hyssop, Crops.Clover],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 1095, optimalFertilizer: Amendments.Bone, plantSpacingInches: 96,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 69, protein: 0.7, vitaminC: 3.2, vitaminA: 3 }
    },
    [Crops.Currant]: {
        name: 'Currant', caloriesPerPlant: 750, nitrogenRequired: 13, phosphorusRequired: 2, potassiumRequired: 13, soilType: SoilType.Clay,
        companionCrops: [Crops.Gooseberry, Crops.Comfrey],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 5,
        growthTimeDays: 730, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 48,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 56, protein: 1.4, vitaminC: 41, vitaminA: 2 }
    },
    [Crops.Gooseberry]: {
        name: 'Gooseberry', caloriesPerPlant: 590, nitrogenRequired: 13, phosphorusRequired: 2, potassiumRequired: 13, soilType: SoilType.Clay,
        companionCrops: [Crops.Currant, Crops.Tomato],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 5,
        growthTimeDays: 730, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 48,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 44, protein: 0.9, vitaminC: 28, vitaminA: 15 }
    },
    [Crops.Raspberry]: {
        name: 'Raspberry', caloriesPerPlant: 130, nitrogenRequired: 3.2, phosphorusRequired: 0.49, potassiumRequired: 3.2, soilType: SoilType.Loam,
        companionCrops: [Crops.Tansy, Crops.Garlic],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 5,
        growthTimeDays: 425, optimalFertilizer: Amendments.LeafMold, plantSpacingInches: 24,
        phMin: 5.5, phMax: 6.5, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 52, protein: 1.2, vitaminC: 26, vitaminA: 2 }
    },

    // Dye and fodder crops
    [Crops.Madder]: {
        name: 'Madder', caloriesPerPlant: 0, nitrogenRequired: 0.83, phosphorusRequired: 0.12, potassiumRequired: 1, soilType: SoilType.Loam,
        companionCrops: [],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 1095, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 12,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.Overwinters, perennial: false, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Woad]: {
        name: 'Woad', caloriesPerPlant: 0, nitrogenRequired: 1, phosphorusRequired: 0.094, potassiumRequired: 1.1, soilType: SoilType.Loam,
        companionCrops: [],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 5,
        growthTimeDays: 90, optimalFertilizer: Amendments.Lime, plantSpacingInches: 12,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.Overwinters, perennial: false, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Hay]: {
        name: 'Hay', caloriesPerPlant: 0, nitrogenRequired: 0.042, phosphorusRequired: 0.0062, potassiumRequired: 0.054, soilType: SoilType.Clay,
        companionCrops: [Crops.Clover, Crops.Timothy],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 9,
        growthTimeDays: 425, optimalFertilizer: Amendments.Gypsum, plantSpacingInches: 2.4,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Clover]: {
        name: 'Clover', caloriesPerPlant: 0, nitrogenRequired: 0.017, phosphorusRequired: 0.0062, potassiumRequired: 0.062, soilType: SoilType.Clay,
        companionCrops: [Crops.Timothy, Crops.Hay, Crops.Wheat, Crops.Oats],
        plantingMonthOptimum: 4, plantingMonthEarliest: 3, plantingMonthLatest: 8,
        growthTimeDays: 425, optimalFertilizer: Amendments.Gypsum, plantSpacingInches: 2.4,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: true,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Timothy]: {
        name: 'Timothy', caloriesPerPlant: 0, nitrogenRequired: 0.042, phosphorusRequired: 0.0062, potassiumRequired: 0.054, soilType: SoilType.Clay,
        companionCrops: [Crops.Clover],
        plantingMonthOptimum: 8, plantingMonthEarliest: 4, plantingMonthLatest: 9,
        growthTimeDays: 300, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 2.4,
        phMin: 5.5, phMax: 7.0, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: true,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },

    // Southern crops. Yields are typical good-farm figures (estimates): sweet potato ~5 t/acre, cowpea and peanut
    // ~0.6-0.75 t of dry seed, rice and Guinea corn ~0.75 t of grain, sugarcane ~1 t of sugar, oranges ~12 t, figs ~5 t,
    // muscadines ~3 t, peppers ~3.5 t, eggplant ~5 t, sesame ~0.3 t. Nitrogen, phosphorus and potassium follow the same
    // uptake-per-harvest method as above; cowpea and peanut fix ~60% of their N. Peanuts need calcium, hence gypsum
    // (calcium isn't modeled). The New England planting months only matter where these grow there (pepper, eggplant).
    [Crops.SweetPotato]: {
        name: 'Sweet Potato', caloriesPerPlant: 200, nitrogenRequired: 0.93, phosphorusRequired: 0.16, potassiumRequired: 1.9, soilType: SoilType.Sand,
        companionCrops: [Crops.Cowpea],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 120, optimalFertilizer: Amendments.WoodAsh, plantSpacingInches: 18,
        phMin: 5.5, phMax: 6.5, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 86, protein: 1.6, vitaminC: 2.4, vitaminA: 709 }
    },
    [Crops.Cowpea]: {
        name: 'Cowpea (Field Pea)', caloriesPerPlant: 10, nitrogenRequired: 0.071, phosphorusRequired: 0.023, potassiumRequired: 0.084, soilType: SoilType.Sand,
        companionCrops: [Crops.Corn, Crops.SweetPotato, Crops.GuineaCorn],
        plantingMonthOptimum: 6, plantingMonthEarliest: 6, plantingMonthLatest: 6,
        growthTimeDays: 90, optimalFertilizer: Amendments.WoodAsh, plantSpacingInches: 6,
        phMin: 5.5, phMax: 6.5, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 336, protein: 23.5, vitaminC: 1.5, vitaminA: 2 }
    },
    [Crops.Okra]: {
        name: 'Okra', caloriesPerPlant: 62, nitrogenRequired: 1.5, phosphorusRequired: 0.23, potassiumRequired: 1.8, soilType: SoilType.Loam,
        companionCrops: [Crops.Pepper, Crops.Eggplant, Crops.Cowpea],
        plantingMonthOptimum: 6, plantingMonthEarliest: 6, plantingMonthLatest: 6,
        growthTimeDays: 80, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 18,
        phMin: 6.0, phMax: 6.8, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 33, protein: 1.9, vitaminC: 23, vitaminA: 36 }
    },
    [Crops.Peanut]: {
        name: 'Peanut', caloriesPerPlant: 89, nitrogenRequired: 0.5, phosphorusRequired: 0.16, potassiumRequired: 0.75, soilType: SoilType.Sand,
        companionCrops: [Crops.Corn],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 5,
        growthTimeDays: 130, optimalFertilizer: Amendments.Gypsum, plantSpacingInches: 12,
        phMin: 5.8, phMax: 6.5, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 567, protein: 25.8, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Rice]: {
        name: 'Rice', caloriesPerPlant: 2.3, nitrogenRequired: 0.016, phosphorusRequired: 0.0028, potassiumRequired: 0.013, soilType: SoilType.Clay,
        companionCrops: [],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 5,
        growthTimeDays: 120, optimalFertilizer: Amendments.Muck, plantSpacingInches: 2.4,
        phMin: 5.5, phMax: 6.5, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 365, protein: 7.1, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Sugarcane]: {
        name: 'Sugarcane', caloriesPerPlant: 320, nitrogenRequired: 6.2, phosphorusRequired: 0.62, potassiumRequired: 9.3, soilType: SoilType.Loam,
        companionCrops: [],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 5,
        growthTimeDays: 300, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 24,
        phMin: 6.0, phMax: 7.5, frostTolerance: FrostTolerance.Tender, perennial: true, coolSeason: false,
        nutrition: { kcal: 387, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Cotton]: {
        name: 'Cotton', caloriesPerPlant: 0, nitrogenRequired: 1.9, phosphorusRequired: 0.28, potassiumRequired: 1.9, soilType: SoilType.Sand,
        companionCrops: [],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 5,
        growthTimeDays: 150, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 18,
        phMin: 5.8, phMax: 7.0, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 0, protein: 0, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.GuineaCorn]: {
        name: 'Guinea Corn (Sorghum)', caloriesPerPlant: 51, nitrogenRequired: 0.47, phosphorusRequired: 0.084, potassiumRequired: 0.37, soilType: SoilType.Sand,
        companionCrops: [Crops.Cowpea],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 110, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 12,
        phMin: 5.5, phMax: 7.5, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 329, protein: 10.6, vitaminC: 0, vitaminA: 0 }
    },
    [Crops.Orange]: {
        name: 'Orange', caloriesPerPlant: 47000, nitrogenRequired: 600, phosphorusRequired: 90, potassiumRequired: 720, soilType: SoilType.Sand,
        companionCrops: [],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 1825, optimalFertilizer: Amendments.Muck, plantSpacingInches: 240,
        phMin: 6.0, phMax: 7.0, frostTolerance: FrostTolerance.Tender, perennial: true, coolSeason: false,
        nutrition: { kcal: 47, protein: 0.9, vitaminC: 53, vitaminA: 11 }
    },
    [Crops.Fig]: {
        name: 'Fig', caloriesPerPlant: 17300, nitrogenRequired: 140, phosphorusRequired: 21, potassiumRequired: 140, soilType: SoilType.Loam,
        companionCrops: [],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 730, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 180,
        phMin: 6.0, phMax: 6.5, frostTolerance: FrostTolerance.Tender, perennial: true, coolSeason: false,
        nutrition: { kcal: 74, protein: 0.75, vitaminC: 2, vitaminA: 7 }
    },
    [Crops.Muscadine]: {
        name: 'Muscadine Grape', caloriesPerPlant: 14200, nitrogenRequired: 149, phosphorusRequired: 22, potassiumRequired: 149, soilType: SoilType.Sand,
        companionCrops: [],
        plantingMonthOptimum: 4, plantingMonthEarliest: 4, plantingMonthLatest: 5,
        growthTimeDays: 1095, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 240,
        phMin: 5.5, phMax: 6.5, frostTolerance: FrostTolerance.Overwinters, perennial: true, coolSeason: false,
        nutrition: { kcal: 57, protein: 0.8, vitaminC: 6.5, vitaminA: 0 }
    },
    [Crops.Pepper]: {
        name: 'Pepper', caloriesPerPlant: 43, nitrogenRequired: 0.66, phosphorusRequired: 0.079, potassiumRequired: 1, soilType: SoilType.Loam,
        companionCrops: [Crops.Okra, Crops.Tomato, Crops.Eggplant],
        plantingMonthOptimum: 6, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 80, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 18,
        phMin: 6.0, phMax: 6.8, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 26, protein: 1, vitaminC: 128, vitaminA: 157 }
    },
    [Crops.Eggplant]: {
        name: 'Eggplant', caloriesPerPlant: 100, nitrogenRequired: 1.6, phosphorusRequired: 0.19, potassiumRequired: 2.5, soilType: SoilType.Loam,
        companionCrops: [Crops.Pepper, Crops.BeanCommon],
        plantingMonthOptimum: 6, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 80, optimalFertilizer: Amendments.CowManure, plantSpacingInches: 24,
        phMin: 5.5, phMax: 6.8, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 25, protein: 1, vitaminC: 2.2, vitaminA: 1 }
    },
    [Crops.Sesame]: {
        name: 'Sesame (Benne)', caloriesPerPlant: 9, nitrogenRequired: 0.079, phosphorusRequired: 0.014, potassiumRequired: 0.063, soilType: SoilType.Sand,
        companionCrops: [],
        plantingMonthOptimum: 5, plantingMonthEarliest: 5, plantingMonthLatest: 6,
        growthTimeDays: 100, optimalFertilizer: Amendments.WoodAsh, plantSpacingInches: 6,
        phMin: 5.5, phMax: 7.5, frostTolerance: FrostTolerance.Tender, perennial: false, coolSeason: false,
        nutrition: { kcal: 573, protein: 17.7, vitaminC: 0, vitaminA: 0 }
    }
}

// Effect of one application of each amendment on a 1 sq ft square, from a typical period application rate x nutrient
// content x first-season availability. Manure contents are Kentucky/UMass/Missouri extension averages (dairy 11-9-12,
// swine 9-9-8, layer 30-40-30, sheep 22-27-22 lb N-P2O5-K2O per ton) with ~30-50% of N, 80% of P and 90% of K available
// the first season. Other materials use typical organic fertilizer analyses (fish ~2.5% N, bone 3.5% N and 22% P2O5,
// hoof and horn 13% N, wood ash ~1.5% P2O5 and 5% K2O, fresh seaweed ~0.3% N and 1% K2O), UMass green manure N credits,
// and ~0.5 pH per 2 t/acre of limestone. Organic matter is percentage points added to the top 6": tons x dry matter x the
// share that becomes stable humus (estimates: ~0.6 compost, ~0.22-0.25 manures, calibrated so yearly manuring builds organic matter at roughly
// the pace of Rothamsted's Broadbalk manured plot, ~0.15 straw and green manure, ~0.1 fish)
// / 10 t, the weight of 1% organic matter in an acre's top 6". Entries marked (est.) in rate are estimates. Negative nitrogen is N tied up by
// decaying high-carbon material.
export const AmendmentData: Record<Amendments, AmendmentMetaData> = {
    [Amendments.CowManure]: { name: 'Cow Manure', rate: '20 t/acre', nitrogen: 0.8, phosphorus: 0.65, potassium: 1.9, ph: 0, moisture: 2, organicMatter: 0.1 },
    [Amendments.HorseManure]: { name: 'Horse Manure', rate: '20 t/acre', nitrogen: 0.75, phosphorus: 0.36, potassium: 1.6, ph: 0, moisture: 2, organicMatter: 0.13 },
    [Amendments.SheepManure]: { name: 'Sheep Manure', rate: '10 t/acre', nitrogen: 0.8, phosphorus: 0.98, potassium: 1.7, ph: 0, moisture: 1, organicMatter: 0.075 },
    [Amendments.SwineManure]: { name: 'Swine Manure', rate: '10 t/acre', nitrogen: 0.37, phosphorus: 0.33, potassium: 0.62, ph: 0, moisture: 1, organicMatter: 0.044 },
    [Amendments.PoultryManure]: { name: 'Poultry Manure', rate: '4 t/acre', nitrogen: 0.62, phosphorus: 0.58, potassium: 0.93, ph: 0, moisture: 0, organicMatter: 0.04 },
    [Amendments.PigeonDung]: { name: 'Pigeon Dung', rate: '3 t/acre (est. content)', nitrogen: 0.62, phosphorus: 0.49, potassium: 0.7, ph: 0, moisture: 0, organicMatter: 0.036 },
    [Amendments.NightSoil]: { name: 'Night Soil', rate: '5 t/acre (est. content)', nitrogen: 0.39, phosphorus: 0.15, potassium: 0.23, ph: 0, moisture: 1, organicMatter: 0.015 },
    [Amendments.Fish]: { name: 'Fish', rate: '5 t/acre, ~3 fish per corn hill', nitrogen: 1.6, phosphorus: 0.54, potassium: 0.23, ph: 0, moisture: 0, organicMatter: 0.013 },
    [Amendments.Alewife]: { name: 'Alewife', rate: '5 t/acre, ~3 fish per corn hill', nitrogen: 1.6, phosphorus: 0.54, potassium: 0.23, ph: 0, moisture: 0, organicMatter: 0.013 },
    [Amendments.Menhaden]: { name: 'Menhaden', rate: '5 t/acre', nitrogen: 1.6, phosphorus: 0.54, potassium: 0.23, ph: 0, moisture: 0, organicMatter: 0.013 },
    [Amendments.Shellfish]: { name: 'Shellfish', rate: '5 t/acre crushed (est.)', nitrogen: 0.31, phosphorus: 0.057, potassium: 0.078, ph: 0.3, moisture: 0, organicMatter: 0.005 },
    [Amendments.ShellLime]: { name: 'Shell Lime', rate: '2 t/acre burned shell', nitrogen: 0, phosphorus: 0, potassium: 0, ph: 0.6, moisture: 0, organicMatter: 0 },
    [Amendments.Seaweed]: { name: 'Seaweed', rate: '10 t/acre fresh', nitrogen: 0.36, phosphorus: 0.073, potassium: 1.6, ph: 0, moisture: 1, organicMatter: 0.03 },
    [Amendments.Eelgrass]: { name: 'Eelgrass', rate: '10 t/acre (est. content)', nitrogen: 0.16, phosphorus: 0.073, potassium: 0.78, ph: 0, moisture: 3, organicMatter: 0.075 },
    [Amendments.SaltMarshHay]: { name: 'Salt Marsh Hay', rate: '2 t/acre mulch (est. content)', nitrogen: 0.042, phosphorus: 0.036, potassium: 0.39, ph: 0, moisture: 4, organicMatter: 0.042 },
    [Amendments.HorseshoeCrab]: { name: 'Horseshoe Crab', rate: '3 t/acre crushed (est. content)', nitrogen: 1.1, phosphorus: 0.11, potassium: 0.12, ph: 0.1, moisture: 0, organicMatter: 0.013 },
    [Amendments.WoodAsh]: { name: 'Wood Ash', rate: '1 t/acre hardwood ash', nitrogen: 0, phosphorus: 0.11, potassium: 0.78, ph: 0.3, moisture: 0, organicMatter: 0 },
    [Amendments.Lime]: { name: 'Lime', rate: '2 t/acre ground limestone', nitrogen: 0, phosphorus: 0, potassium: 0, ph: 0.5, moisture: 0, organicMatter: 0 },
    [Amendments.Marl]: { name: 'Marl', rate: '5 t/acre calcareous marl (est.)', nitrogen: 0, phosphorus: 0.045, potassium: 0.22, ph: 0.4, moisture: 0, organicMatter: 0 },
    [Amendments.Gypsum]: { name: 'Gypsum', rate: '1 t/acre plaster; supplies calcium and sulfur, not modeled', nitrogen: 0, phosphorus: 0, potassium: 0, ph: 0, moisture: 0, organicMatter: 0 },
    [Amendments.Soot]: { name: 'Soot', rate: '1 t/acre chimney soot (est. content)', nitrogen: 0.44, phosphorus: 0, potassium: 0, ph: -0.1, moisture: 0, organicMatter: 0.045 },
    [Amendments.Bone]: { name: 'Bone', rate: '1 t/acre crushed bone, slow release', nitrogen: 0.22, phosphorus: 0.6, potassium: 0, ph: 0.1, moisture: 0, organicMatter: 0.019 },
    [Amendments.Clay]: { name: 'Clay', rate: '50 t/acre worked into light soil (est.)', nitrogen: 0, phosphorus: 0, potassium: 0, ph: 0, moisture: 3, organicMatter: 0 },
    [Amendments.Sand]: { name: 'Sand', rate: '50 t/acre worked into heavy soil (est.)', nitrogen: 0, phosphorus: 0, potassium: 0, ph: 0, moisture: -3, organicMatter: 0 },
    [Amendments.Muck]: { name: 'Muck', rate: '20 t/acre swamp muck (est. content)', nitrogen: 0.42, phosphorus: 0.15, potassium: 0.62, ph: -0.2, moisture: 4, organicMatter: 0.3 },
    [Amendments.SwampMud]: { name: 'Swamp Mud', rate: '20 t/acre (est. content)', nitrogen: 0.21, phosphorus: 0.29, potassium: 0.93, ph: -0.1, moisture: 3, organicMatter: 0.08 },
    [Amendments.Compost]: { name: 'Compost', rate: '10 t/acre', nitrogen: 0.31, phosphorus: 0.32, potassium: 1.6, ph: 0.1, moisture: 3, organicMatter: 0.3 },
    [Amendments.LeafMold]: { name: 'Leaf Mold', rate: '10 t/acre (est. content)', nitrogen: 0.1, phosphorus: 0.15, potassium: 0.47, ph: -0.1, moisture: 4, organicMatter: 0.2 },
    [Amendments.Straw]: { name: 'Straw', rate: '2 t/acre mulch; ties up nitrogen as it decays', nitrogen: -0.12, phosphorus: 0.029, potassium: 0.47, ph: 0, moisture: 4, organicMatter: 0.026 },
    [Amendments.Hay]: { name: 'Hay', rate: '2 t/acre mulch', nitrogen: 0.12, phosphorus: 0.073, potassium: 0.62, ph: 0, moisture: 4, organicMatter: 0.026 },
    [Amendments.Sod]: { name: 'Turned Sod', rate: 'grass sod turned under (UMass N credit 20-40 lb/acre)', nitrogen: 0.31, phosphorus: 0.025, potassium: 0.19, ph: 0, moisture: 1, organicMatter: 0.075 },
    [Amendments.GreenManure]: { name: 'Green Manure', rate: 'grass or grain cover turned under (est.)', nitrogen: 0.42, phosphorus: 0.023, potassium: 0.23, ph: 0, moisture: 1, organicMatter: 0.03 },
    [Amendments.CloverGreenManure]: { name: 'Clover Green Manure', rate: 'good clover stand turned under (UMass N credit 60-90 lb/acre)', nitrogen: 0.78, phosphorus: 0.023, potassium: 0.31, ph: 0, moisture: 1, organicMatter: 0.037 },
    [Amendments.BuckwheatGreenManure]: { name: 'Buckwheat Green Manure', rate: 'buckwheat turned under; mobilizes soil phosphorus (est.)', nitrogen: 0.21, phosphorus: 0.068, potassium: 0.16, ph: 0, moisture: 1, organicMatter: 0.022 },
    [Amendments.Mulch]: { name: 'Mulch', rate: '5 t/acre leaves or chips; ties up nitrogen (est.)', nitrogen: -0.1, phosphorus: 0, potassium: 0, ph: 0, moisture: 5, organicMatter: 0.075 },
    [Amendments.Peat]: { name: 'Peat', rate: '10 t/acre (est. content)', nitrogen: 0.1, phosphorus: 0.036, potassium: 0.078, ph: -0.4, moisture: 5, organicMatter: 0.4 },
    [Amendments.Sawdust]: { name: 'Sawdust', rate: '3 t/acre; ties up nitrogen as it decays (est.)', nitrogen: -0.31, phosphorus: 0, potassium: 0, ph: -0.1, moisture: 3, organicMatter: 0.063 },
    [Amendments.TanbarkWaste]: { name: 'Tanbark Waste', rate: '5 t/acre spent tanbark (est. content)', nitrogen: 0.052, phosphorus: 0.036, potassium: 0.16, ph: -0.2, moisture: 3, organicMatter: 0.1 },
    [Amendments.HairAndWool]: { name: 'Hair and Wool', rate: '1 t/acre, slow release', nitrogen: 0.87, phosphorus: 0, potassium: 0, ph: 0, moisture: 0, organicMatter: 0.018 },
    [Amendments.HoofAndHorn]: { name: 'Hoof and Horn', rate: '1 t/acre, slow release', nitrogen: 1.1, phosphorus: 0.091, potassium: 0, ph: 0, moisture: 0, organicMatter: 0.018 },
    [Amendments.SlaughterhouseWaste]: { name: 'Slaughterhouse Waste', rate: '2 t/acre blood and offal (est. content)', nitrogen: 0.75, phosphorus: 0.15, potassium: 0.16, ph: 0, moisture: 0, organicMatter: 0.006 },
    [Amendments.Urine]: { name: 'Urine', rate: '5 t/acre, about 0.1 L per sq ft', nitrogen: 0.66, phosphorus: 0.041, potassium: 0.47, ph: 0, moisture: 0, organicMatter: 0 }
}

// Livestock kept on pastures, kept simple: a pasture's animals produce one food, scaled by how well its grass grows.
// Figures are period-typical estimates for 1830s New England:
//   Cow: ~2 acres of pasture per cow; ~2,000 lb of milk a year (far below modern cows) made into ~200 lb of cheese at
//     ~10 lb milk per lb. Turned out to grass in spring; milk and cheese through the May-October grazing season.
//   Pigs: ~0.1 acre per hog; spring piglets raised to a mid-November slaughter for ~150 lb of pork and lard each.
//   Chickens: ~10 sq ft of run per hen on excellent forage, more on poorer ground (see spacePerAnimal); ~100 eggs a
//     year, mostly March-October (period hens laid far fewer than modern).
// forageDependence is how much of the animal's output depends on the pasture rather than scraps and grain. For hens,
// forage sets how many fit instead, so their output doesn't depend on it again.
// Nutrition is per 100 g, approximate USDA FoodData Central values (cheddar cheese; pork carcass lean and fat; whole
// egg). Manure is what each animal drops on its pasture over a full season, from extension manure figures (cow ~5 t,
// hog ~1.5 t, hen ~90 lb), with first-season availability as for amendments; organicMatterTons is the share that
// becomes stable organic matter.
export const LivestockData: Record<Livestock, LivestockMetaData> = {
    [Livestock.Cow]: {
        name: 'Cow', product: 'Cheese', sqFtPerAnimal: 87120, productKgPerAnimal: 91, forageDependence: 1,
        placementMonthEarliest: 4, placementMonthLatest: 6,
        productionStart: { month: 5, day: 1 }, productionEnd: { month: 10, day: 31 }, slaughter: false,
        nutrition: { kcal: 403, protein: 25, vitaminC: 0, vitaminA: 265 },
        manurePerAnimal: { nitrogen: 8600, phosphorus: 7100, potassium: 20000, organicMatterTons: 0.25 }
    },
    [Livestock.Pigs]: {
        name: 'Pigs', product: 'Pork', sqFtPerAnimal: 4356, productKgPerAnimal: 68, forageDependence: 0.5,
        placementMonthEarliest: 4, placementMonthLatest: 5,
        productionStart: { month: 4, day: 1 }, productionEnd: { month: 11, day: 15 }, slaughter: true,
        nutrition: { kcal: 376, protein: 13.9, vitaminC: 0.3, vitaminA: 2 },
        manurePerAnimal: { nitrogen: 2450, phosphorus: 2140, potassium: 4100, organicMatterTons: 0.066 }
    },
    [Livestock.Chickens]: {
        name: 'Chickens', product: 'Eggs', sqFtPerAnimal: 10, productKgPerAnimal: 5, forageDependence: 0,
        placementMonthEarliest: 3, placementMonthLatest: 5,
        productionStart: { month: 3, day: 1 }, productionEnd: { month: 10, day: 31 }, slaughter: false,
        nutrition: { kcal: 143, protein: 12.6, vitaminC: 0, vitaminA: 160 },
        manurePerAnimal: { nitrogen: 310, phosphorus: 285, potassium: 450, organicMatterTons: 0.0045 }
    },
}
