import * as React from 'react'
import { useStore } from '../common/store'
import { onTogglePlaying } from '../common/Thunks'
import { formatDate } from '../common/Time'
import { seasonName } from '../common/Season'
import { colors, FONT_SIZE } from '../styles/AppStyles'

const box = {
    padding: '6px 10px', background: 'rgba(0,0,0,0.75)', color: colors.white, fontSize: FONT_SIZE,
    border: `1px solid ${colors.darkGray}`
}

// Current date with a play/pause button; Space also toggles
export default () => {
    const homestead = useStore(s => s.homestead)
    const playing = useStore(s => s.playing)

    React.useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if(e.code !== 'Space' || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
            // Also stops Space from pressing whichever button has focus
            e.preventDefault()
            onTogglePlaying()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [])

    if(!homestead) return null
    return <>
        <button onClick={onTogglePlaying} title="Space" style={{ ...box, cursor: 'pointer', minWidth: 60 }}>
            {playing ? 'Pause' : 'Play'}
        </button>
        <div style={box}>{seasonName(homestead.month)} · {formatDate(homestead)}</div>
    </>
}
