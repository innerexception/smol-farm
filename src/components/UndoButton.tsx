import * as React from 'react'
import { useStore } from '../common/store'
import { onUndo } from '../common/Thunks'
import { colors, FONT_SIZE } from '../styles/AppStyles'

// Undoes the last action; also bound to Ctrl+Z / Cmd+Z. Only shown while time is paused and there's something to undo,
// since resuming time clears the history.
export default () => {
    const undoCount = useStore(s => s.undoHistory.length)
    const playing = useStore(s => s.playing)

    React.useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z'){
                e.preventDefault()
                onUndo()
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [])

    if(!undoCount || playing) return null
    return (
        <button onClick={onUndo} title="Ctrl+Z / Cmd+Z" style={{
            padding: '6px 10px', cursor: 'pointer',
            background: 'rgba(0,0,0,0.75)', color: colors.white, fontSize: FONT_SIZE,
            border: `1px solid ${colors.darkGray}`
        }}>
            Undo
        </button>
    )
}
