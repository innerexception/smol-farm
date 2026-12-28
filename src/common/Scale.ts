// Side length of one grid square, which depends on the game mode: larger homesteads use larger squares so the grid
// never holds more than about 36,864 squares. Set from the homestead whenever one is created.
let plotSizeInches = 12

export const setPlotSize = (inches: number) => { plotSizeInches = inches }

export const plotSize = () => plotSizeInches

// Area of one grid square in sq ft. Per-sq-ft rates (soil supply, amendments) are multiplied by this.
export const squareArea = () => (plotSizeInches / 12) ** 2

// e.g. "1 ft" or "6.9 ft"
export const squareSideLabel = () => `${Number((plotSizeInches / 12).toPrecision(2))} ft`
