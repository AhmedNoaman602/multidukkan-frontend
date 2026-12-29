import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { useUser } from '../../hooks/useUser'
import { useTranslation } from '../../i18n/useTranslation'
import { needsTab } from '../../lib/formKeys'
import { canViewCostData } from '../../lib/permissions'
import { SHEET_KINDS } from './kinds'

const SWITCH_KEY = 'Tab'

// Money in, money out.
const ICONS = {
    customers: { Icon: ArrowDownLeft, color: 'text-green-400' },
    suppliers: { Icon: ArrowUpRight, color: 'text-orange-400' },
}

// The slanted folder shape sits behind the label, so the text itself stays straight.
const TAB = `relative isolate flex items-center justify-center gap-2 h-11 pt-2 px-7 sm:px-9 text-sm font-medium
    before:content-[''] before:absolute before:inset-0 before:-z-10 before:rounded-t-xl before:border before:border-b-0
    before:origin-bottom before:[transform:perspective(60px)_rotateX(16deg)] before:transition-colors`
const FRONT = `z-10 -mb-px text-white before:bg-gray-900 before:border-blue-500
    animate-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none`
const BACK = 'z-0 text-gray-400 hover:text-white before:bg-gray-950 before:border-gray-700 hover:before:bg-gray-800'

// Customers' sheets or suppliers', as two folder tabs joined to the panel that holds the page. `page` is what
// follows the address, so each tab opens the same page of the other side. Only the owner may see supplier
// sheets, so everybody else gets the panel without tabs. The Tab key switches too.
export default function SheetTabs({ of, page = '', children }) {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const showTabs = canViewCostData(useUser())
    const otherSide = Object.keys(SHEET_KINDS).find(side => side !== of)
    const otherPage = `${SHEET_KINDS[otherSide].path}${page}`

    useEffect(() => {
        if (!showTabs) return
        const switchTab = (e) => {
            if (e.key !== SWITCH_KEY || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return
            // A window open over the page keeps the keys to itself.
            if (needsTab(e.target) || document.querySelector('.fixed.inset-0')) return
            e.preventDefault()
            if (!e.repeat) navigate(otherPage)
        }
        window.addEventListener('keydown', switchTab)
        return () => window.removeEventListener('keydown', switchTab)
    }, [showTabs, otherPage, navigate])

    return (
        <>
            {showTabs && (
                <div className="flex ps-3">
                    {Object.entries(SHEET_KINDS).map(([side, { path }], index) => {
                        const { Icon, color } = ICONS[side]
                        const front = side === of

                        return (
                            <Link
                                key={side}
                                to={`${path}${page}`}
                                aria-current={front ? 'page' : undefined}
                                aria-keyshortcuts={front ? undefined : SWITCH_KEY}
                                className={`${TAB} ${front ? FRONT : BACK} ${index > 0 ? '-ms-5' : ''}`}
                            >
                                <Icon size={16} className={`shrink-0 ${color} ${front ? '' : 'opacity-60'}`} />
                                {t(`cashSheet.tabs.${side}`)}
                            </Link>
                        )
                    })}
                    <span className="hidden md:flex items-center gap-1.5 ms-3 pt-2 text-xs text-gray-500">
                        <kbd className="px-1.5 py-0.5 bg-gray-800 text-gray-400 rounded border border-gray-700">{SWITCH_KEY}</kbd>
                        {t('cashSheet.tabs.switchHint')}
                    </span>
                </div>
            )}
            <div className={`bg-gray-900 border border-gray-800 rounded-xl p-4 ${showTabs ? 'border-t-blue-500' : ''}`}>
                {children}
            </div>
        </>
    )
}
