import * as React from 'react'
import { ZoomLevel } from '../../enum'
import { useStore } from '../common/store'
import { onToggleZoom } from '../common/Thunks'
import { colors, FONT_SIZE } from '../styles/AppStyles'

export default () => {
    const zoomLevel = useStore(s => s.zoomLevel)

    return (
        <button onClick={onToggleZoom} style={{
            padding: '6px 10px', cursor: 'pointer',
            background: 'rgba(0,0,0,0.75)', color: colors.white, fontSize: FONT_SIZE,
            border: `1px solid ${colors.darkGray}`
        }}>
            {zoomLevel === ZoomLevel.Overview ? 'Zoom in' : 'Zoom out'}
        </button>
    )
}
