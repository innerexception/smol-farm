import { AreaSelection, useStore } from "./store"
import MapScene from "../components/scenes/MapScene"
import IntroScene from "../components/scenes/IntroScene"
import { Amendments, Crops, GameMode, Livestock, Menu, Overlay, Region, ZoomLevel } from "../../enum"

export const onSetScene = (s:MapScene) => {
    useStore.getState().setScene(s)
}

export const onSetIntroScene = (s:IntroScene) => {
    useStore.getState().setIntroScene(s)
}

export const onNewHomestead = (mode: GameMode, region: Region) => {
    useStore.getState().newHomestead(mode, region)
}

export const onHoverPlot = (p: { row: number, col: number } | null) => {
    const current = useStore.getState().hoveredPlot
    if(current?.row === p?.row && current?.col === p?.col) return
    useStore.getState().setHoveredPlot(p)
}

// Selecting the already-selected crop deselects it
export const onSelectCrop = (c: Crops | null) => {
    const current = useStore.getState().selectedCrop
    useStore.getState().setSelectedCrop(c === current ? null : c)
}

export const onHoverCrop = (c: Crops | null) => {
    useStore.getState().setHoveredCrop(c)
}

export const onPlantArea = (start: { row: number, col: number }, end: { row: number, col: number }) => {
    useStore.getState().plantSelectedCrop(start, end)
}

export const onSetAreaSelection = (a: AreaSelection | null) => {
    useStore.getState().setAreaSelection(a)
}

export const onTogglePlaying = () => {
    useStore.getState().setPlaying(!useStore.getState().playing)
}

export const onAdvanceDay = () => {
    useStore.getState().advanceDay()
}

export const onUndo = () => {
    useStore.getState().undo()
}

export const onClearSelection = () => {
    useStore.getState().setSelectedCrop(null)
    useStore.getState().setSelectedAmendment(null)
    useStore.getState().setSelectedLivestock(null)
}

// Selecting the already-selected livestock deselects it
export const onSelectLivestock = (l: Livestock) => {
    const current = useStore.getState().selectedLivestock
    useStore.getState().setSelectedLivestock(l === current ? null : l)
}

export const onPlacePasture = (start: { row: number, col: number }, end: { row: number, col: number }) => {
    useStore.getState().placeSelectedPasture(start, end)
}

// Opening the already-open menu closes it
export const onToggleMenu = (m: Menu) => {
    const current = useStore.getState().openMenu
    useStore.getState().setOpenMenu(m === current ? null : m)
}

// Selecting the already-selected amendment deselects it
export const onSelectAmendment = (a: Amendments) => {
    const current = useStore.getState().selectedAmendment
    useStore.getState().setSelectedAmendment(a === current ? null : a)
}

export const onHoverAmendment = (a: Amendments | null) => {
    useStore.getState().setHoveredAmendment(a)
}

export const onAmendAt = (row: number, col: number) => {
    useStore.getState().amendSelectedAt(row, col)
}

export const onSetOverlay = (o: Overlay) => {
    useStore.getState().setOverlay(o)
}

export const onSetZoomLevel = (z: ZoomLevel) => {
    useStore.getState().setZoomLevel(z)
}

export const onToggleZoom = () => {
    const current = useStore.getState().zoomLevel
    onSetZoomLevel(current === ZoomLevel.Overview ? ZoomLevel.Detail : ZoomLevel.Overview)
}

export const onStartOver = () => {
    useStore.getState().startOver()
}

export const onStartGame = () => {
    useStore.getState().introScene?.startGame()
}
