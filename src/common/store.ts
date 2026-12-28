import { create } from 'zustand'
import IntroScene from '../components/scenes/IntroScene'
import MapScene from '../components/scenes/MapScene'
import { Amendments, Crops, GameMode, Livestock, Menu, Overlay, Region, SoilType, ZoomLevel } from '../../enum'
import { amendAt, Harvest, plantArea } from './Planting'
import { advanceDaysWithHarvests, dayNumber, formatDate } from './Time'
import { plantingStatus } from './Season'
import { nitrogenRelease, raisedBedSoil, roundTo, soilBaseline, SOIL_GRADIENT } from './Soil'
import { regionData, setRegion } from './Regions'
import { GAME_MODES } from './Modes'
import { setPlotSize, squareArea } from './Scale'
import { KCAL_PER_PERSON_PER_DAY, storedCalories } from './Food'
import { placePasture } from './Livestock'

// Smooth value noise in [0,1]: random values on a coarse lattice, interpolated across each cell
const valueNoise = (rows: number, cols: number, cellSize: number) => {
    const latticeRows = Math.ceil(rows / cellSize) + 1
    const latticeCols = Math.ceil(cols / cellSize) + 1
    const lattice = Array.from({ length: latticeRows }, () =>
        Array.from({ length: latticeCols }, () => Math.random())
    )
    const smooth = (t: number) => t * t * (3 - 2 * t)
    return Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => {
            const lr = Math.floor(r / cellSize), lc = Math.floor(c / cellSize)
            const tr = smooth((r % cellSize) / cellSize), tc = smooth((c % cellSize) / cellSize)
            const top = lattice[lr][lc] * (1 - tc) + lattice[lr][lc + 1] * tc
            const bottom = lattice[lr + 1][lc] * (1 - tc) + lattice[lr + 1][lc + 1] * tc
            return top * (1 - tr) + bottom * tr
        })
    )
}

const randomSoil = (rows: number, cols: number): SoilType[][] => {
    const coarse = valueNoise(rows, cols, 40)
    const fine = valueNoise(rows, cols, 12)
    const values = coarse.map((row, r) => row.map((v, c) => v * 0.75 + fine[r][c] * 0.25))

    // Split at percentiles so each soil type covers its share of the region's land
    const sorted = values.flat().sort((a, b) => a - b)
    const mix = regionData().soilMix
    let cumulative = 0
    const thresholds = SOIL_GRADIENT.slice(0, -1).map(type => {
        cumulative += mix[type]
        return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * cumulative))]
    })
    return values.map(row => row.map(v => SOIL_GRADIENT[thresholds.filter(t => v >= t).length]))
}

// How far starting values vary +/- from SOIL_BASELINES across the homestead
// Organic matter and nutrients vary as a fraction of the baseline so low sand values can't go negative.
// Raised beds are tended to an even quality, so they vary much less.
const FIELD_SPREAD = { moisture: 5, ph: 0.3, nutrient: 0.25 }
const RAISED_BED_SPREAD = { moisture: 2, ph: 0.1, nutrient: 0.05 }

const randomPlots = (rows: number, cols: number, raisedBeds: boolean): Plot[][] => {
    // Smooth noise in [-1, 1], varying over ~15 ft
    const noise = () => valueNoise(rows, cols, 15).map(row => row.map(v => v * 2 - 1))
    const moistureNoise = noise(), organicNoise = noise(), phosphorusNoise = noise(), potassiumNoise = noise(), phNoise = noise()
    const spread = raisedBeds ? RAISED_BED_SPREAD : FIELD_SPREAD
    const soil = raisedBeds ? Array.from({ length: rows }, () => Array<SoilType>(cols).fill(SoilType.Loam)) : randomSoil(rows, cols)
    return soil.map((row, r) => row.map((soilType, c) => {
        const base = raisedBeds ? raisedBedSoil() : soilBaseline(soilType)
        const organicMatter = roundTo(base.organicMatter * (1 + organicNoise[r][c] * spread.nutrient), 2)
        return {
            soilType,
            cropId: '',
            pastureId: '',
            cultivated: false,
            organicMatter,
            moisture: Math.round(base.moisture + moistureNoise[r][c] * spread.moisture),
            nitrogen: roundTo(nitrogenRelease({ soilType, organicMatter }), 3),
            phosphorus: roundTo(base.phosphorus * (1 + phosphorusNoise[r][c] * spread.nutrient) * squareArea(), 3),
            potassium: roundTo(base.potassium * (1 + potassiumNoise[r][c] * spread.nutrient) * squareArea(), 2),
            ph: roundTo(base.ph + phNoise[r][c] * spread.ph, 1)
        }
    }))
}

// Most recent actions that can be undone
const MAX_UNDO = 50

// Sets the grid scale for the mode before generating, since soil amounts depend on square size
// Sets the region and grid scale before generating, since soil, crops and stores depend on them
const randomHomestead = (mode: GameMode, region: Region): Homestead => {
    setRegion(region)
    setPlotSize(GAME_MODES[mode].plotSizeInches)
    return generateHomestead(mode, region)
}

const generateHomestead = (mode: GameMode, region: Region): Homestead => ({
    mode,
    region,
    plotSizeInches: GAME_MODES[mode].plotSizeInches,
    cash: 25,
    plots: randomPlots(GAME_MODES[mode].rows, GAME_MODES[mode].cols, GAME_MODES[mode].raisedBeds),
    plantings: {},
    fields: {},
    pastures: {},
    day: 1,
    month: 3,
    year: 1835,
    storage: {
        seeds: [],
        food: regionData().startingFood.map(f => ({ ...f })),
        products: []
    },
    family: 2
})

// An area being dragged out for planting or amending: how many plantings it will create or amend, and how many
// footprints are blocked and will be skipped
export interface AreaSelection {
    start: { row: number, col: number }
    end: { row: number, col: number }
    count: number
    skipped: number
}

// Why and when a game ended
export interface GameOver {
    date: string
    daysSurvived: number
}

interface UIState {
    isLoaded: boolean
    scene: MapScene | null
    introScene: IntroScene | null
    homestead: Homestead | null
    // Homestead states before each undoable action, most recent last
    undoHistory: Homestead[]
    playing: boolean
    // The most recent day's harvests, for the map to flash; id changes with every day that has harvests
    harvestEvent: { id: number, harvests: Harvest[] } | null
    hoveredPlot: { row: number, col: number } | null
    selectedCrop: Crops | null
    hoveredCrop: Crops | null // in the crop list
    zoomLevel: ZoomLevel
    overlay: Overlay
    openMenu: Menu | null
    selectedAmendment: Amendments | null
    hoveredAmendment: Amendments | null
    selectedLivestock: Livestock | null
    areaSelection: AreaSelection | null
    setScene: (s: MapScene) => void
    setIntroScene: (s: IntroScene) => void
    setLoaded: (loaded: boolean) => void
    newHomestead: (mode: GameMode, region: Region) => void
    setHoveredPlot: (p: { row: number, col: number } | null) => void
    setSelectedCrop: (c: Crops | null) => void
    setHoveredCrop: (c: Crops | null) => void
    setZoomLevel: (z: ZoomLevel) => void
    setOverlay: (o: Overlay) => void
    plantSelectedCrop: (start: { row: number, col: number }, end: { row: number, col: number }) => void
    undo: () => void
    setPlaying: (playing: boolean) => void
    advanceDay: () => void
    gameOver: GameOver | null
    startOver: () => void
    setOpenMenu: (m: Menu | null) => void
    setSelectedAmendment: (a: Amendments | null) => void
    setHoveredAmendment: (a: Amendments | null) => void
    amendSelectedAt: (row: number, col: number) => void
    setAreaSelection: (a: AreaSelection | null) => void
    setSelectedLivestock: (l: Livestock | null) => void
    placeSelectedPasture: (start: { row: number, col: number }, end: { row: number, col: number }) => void
}

export const useStore = create<UIState>((set, get) => {
    // Replaces the homestead, saving the old one for undo. Undo only works while time is paused, so actions taken
    // while it runs aren't recorded, and actions that change nothing aren't either.
    const commit = (next: Homestead) => {
        const { homestead, undoHistory, playing } = get()
        if(next === homestead) return
        set({ homestead: next, undoHistory: playing ? undoHistory : [...undoHistory, homestead].slice(-MAX_UNDO) })
    }

    return {
        isLoaded: false,
        scene: null,
        introScene: null,
        homestead: null,
        undoHistory: [],
        playing: false,
        harvestEvent: null,
        hoveredPlot: null,
        selectedCrop: null,
        hoveredCrop: null,
        zoomLevel: ZoomLevel.Overview,
        overlay: Overlay.Soil,
        openMenu: Menu.Crops,
        selectedAmendment: null,
        hoveredAmendment: null,
        selectedLivestock: null,
        areaSelection: null,
        setScene: (s) => set({ scene: s }),
        setIntroScene: (s) => set({ introScene: s }),
        setLoaded: (loaded) => set({ isLoaded: loaded }),
        newHomestead: (mode, region) => set({ homestead: randomHomestead(mode, region), hoveredPlot: null, undoHistory: [], playing: false, gameOver: null }),
        gameOver: null,
        // Back to the mode chooser
        startOver: () => set({
            homestead: null, gameOver: null, undoHistory: [], playing: false, hoveredPlot: null, areaSelection: null,
            selectedCrop: null, selectedAmendment: null, hoveredAmendment: null, selectedLivestock: null, harvestEvent: null
        }),
        setHoveredPlot: (p) => set({ hoveredPlot: p }),
        setSelectedCrop: (c) => set({ selectedCrop: c }),
        setHoveredCrop: (c) => set({ hoveredCrop: c }),
        setZoomLevel: (z) => set({ zoomLevel: z }),
        setOverlay: (o) => set({ overlay: o }),
        plantSelectedCrop: (start, end) => {
            const { homestead, selectedCrop } = get()
            if(!homestead || selectedCrop === null || !plantingStatus(selectedCrop, homestead).ok) return
            commit(plantArea(homestead, selectedCrop, start, end))
        },
        // Restores the state before the last action. History only builds up while paused, so no days have passed since.
        undo: () => {
            const { undoHistory, playing } = get()
            if(!undoHistory.length || playing) return
            set({ homestead: undoHistory[undoHistory.length - 1], undoHistory: undoHistory.slice(0, -1) })
        },
        // Resuming time makes everything done so far permanent
        setPlaying: (playing) => set(playing ? { playing, undoHistory: [] } : { playing }),
        advanceDay: () => {
            const { homestead, harvestEvent } = get()
            if(!homestead) return
            const { homestead: next, harvests } = advanceDaysWithHarvests(homestead, 1)
            // The game ends once stores fall below a day's food, after the day's harvests and meals
            if(storedCalories(next) < next.family * KCAL_PER_PERSON_PER_DAY){
                const start = { ...next, year: 1835, month: 3, day: 1 }
                return set({ homestead: next, playing: false, gameOver: { date: formatDate(next), daysSurvived: dayNumber(next) - dayNumber(start) } })
            }
            if(!harvests.length) return set({ homestead: next })
            // Any crop harvest pauses time so the player can see it and plan what's next
            set({ homestead: next, harvestEvent: { id: (harvestEvent?.id ?? 0) + 1, harvests }, playing: false })
        },
        setAreaSelection: (a) => set({ areaSelection: a }),
        // Switching menus drops whatever the previous menu had selected
        setOpenMenu: (m) => set({ openMenu: m, selectedCrop: null, hoveredCrop: null, selectedAmendment: null, hoveredAmendment: null, selectedLivestock: null }),
        setSelectedLivestock: (l) => set({ selectedLivestock: l }),
        placeSelectedPasture: (start, end) => {
            const { homestead, selectedLivestock } = get()
            if(!homestead || selectedLivestock === null) return
            commit(placePasture(homestead, selectedLivestock, start, end))
        },
        setSelectedAmendment: (a) => set({ selectedAmendment: a }),
        setHoveredAmendment: (a) => set({ hoveredAmendment: a }),
        // One click amends the whole field or pasture under it
        amendSelectedAt: (row, col) => {
            const { homestead, selectedAmendment } = get()
            if(!homestead || selectedAmendment === null) return
            commit(amendAt(homestead, selectedAmendment, row, col))
        },
    }
})
