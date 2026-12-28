import * as React from 'react'
import Viewport from './components/Viewport'
import PlotTooltip from './components/PlotTooltip'
import LeftPanel from './components/LeftPanel'
import ZoomToggle from './components/ZoomToggle'
import UndoButton from './components/UndoButton'
import TimeControls from './components/TimeControls'
import FoodProgress from './components/FoodProgress'
import NewGame from './components/NewGame'
import GameOver from './components/GameOver'
import OverlaySelector from './components/OverlaySelector'

export default () => (
    <div style={{display:'flex', width:'100%', height:'100%'}}>
        <LeftPanel/>
        <div style={{position:'relative', flex:1, minWidth:0, height:'100%'}}>
            <Viewport/>
            <PlotTooltip/>
            <FoodProgress/>
            <div style={{position:'absolute', top:8, left:8, display:'flex', gap:8}}>
                <TimeControls/>
                <ZoomToggle/>
                <OverlaySelector/>
                <UndoButton/>
            </div>
        </div>
        <NewGame/>
        <GameOver/>
    </div>
)
