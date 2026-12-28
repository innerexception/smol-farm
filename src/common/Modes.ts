import { GameMode } from "../../enum"

// Each mode's grid has at most 192 x 192 = 36,864 squares, matching the cells the map draws in its close-up view.
// Larger homesteads use larger squares: area = rows x cols x (plotSizeInches / 12)^2 sq ft. 1 acre = 43,560 sq ft.
const MAX_GRID = 192

export const GAME_MODES: Record<GameMode, { name: string, size: string, description: string, rows: number, cols: number, plotSizeInches: number, raisedBeds: boolean }> = {
    [GameMode.HomeGarden]: {
        name: 'Home garden', size: '2,000 sq ft', rows: 45, cols: 45, plotSizeInches: 12, raisedBeds: true,
        description: 'A kitchen garden of good raised-bed loam, already rich in compost and limed. Learn what crops need and how much ground food takes.'
    },
    [GameMode.SmallHomestead]: {
        name: 'Small homestead', size: '1 acre', rows: MAX_GRID, cols: MAX_GRID, plotSizeInches: Math.sqrt(43560) * 12 / MAX_GRID, raisedBeds: false,
        description: 'A village lot of mixed, unimproved soil. Enough for a large garden, a few hogs and chickens, but not a cow.'
    },
    [GameMode.FullHomestead]: {
        name: 'Full homestead', size: '10 acres', rows: MAX_GRID, cols: MAX_GRID, plotSizeInches: 660 * 12 / MAX_GRID, raisedBeds: false,
        description: 'Room for fields, an orchard and pasture. Feeding a family from it depends on keeping the soil from wearing out.'
    },
    [GameMode.WorkingFarm]: {
        name: 'Working farm', size: '40 acres', rows: MAX_GRID, cols: MAX_GRID, plotSizeInches: 1320 * 12 / MAX_GRID, raisedBeds: false,
        description: "A typical 1830s family farm, with room for grain fields, hay, orchard and pasture for cows."
    },
}
