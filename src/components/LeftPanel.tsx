import * as React from 'react'
import { Menu } from '../../enum'
import { useStore } from '../common/store'
import { onToggleMenu } from '../common/Thunks'
import { colors, FONT_SIZE } from '../styles/AppStyles'
import CropMenu from './CropMenu'
import AmendmentMenu from './AmendmentMenu'
import LivestockMenu from './LivestockMenu'

const MENUS: { menu: Menu, label: string }[] = [
    { menu: Menu.Crops, label: 'Crops' },
    { menu: Menu.Amendments, label: 'Amendments' },
    { menu: Menu.Livestock, label: 'Livestock' },
]

// One button per menu; only one menu is open at a time and the panel collapses to its buttons when none is
export default () => {
    const openMenu = useStore(s => s.openMenu)

    return (
        <div style={{
            width: openMenu ? 260 : 'auto', height: '100%', flexShrink: 0, display: 'flex', flexDirection: 'column',
            background: colors.black
        }}>
            <div style={{ display: 'flex', flexDirection: openMenu ? 'row' : 'column', borderBottom: `1px solid ${colors.gray}` }}>
                {MENUS.map(({ menu, label }) => (
                    <button key={menu} onClick={() => onToggleMenu(menu)} style={{
                        flex: 1, padding: '8px 10px', cursor: 'pointer', fontSize: FONT_SIZE, border: 'none',
                        background: menu === openMenu ? colors.darkGreen : colors.black, color: colors.white
                    }}>
                        {label}
                    </button>
                ))}
            </div>
            {openMenu === Menu.Crops && <CropMenu/>}
            {openMenu === Menu.Amendments && <AmendmentMenu/>}
            {openMenu === Menu.Livestock && <LivestockMenu/>}
        </div>
    )
}
