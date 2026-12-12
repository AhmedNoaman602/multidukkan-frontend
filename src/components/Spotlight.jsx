import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from '../i18n/useTranslation'
import { markSeen, nextAnnouncement } from '../lib/announcements'

const CARD_WIDTH = 280
const GAP = 12
const ARROW_OFFSET = 24
const SHOW_AFTER_MS = 3000

const visibleTarget = (name) => {
    const el = document.querySelector(`[data-tour="${name}"]`)
    return el && el.offsetParent !== null ? el : null
}

const clamp = (v, min, max) => Math.min(Math.max(v, min), max)

// Beside a sidebar link (arrow pointing at it), or below a top-bar button (arrow up).
// The card stays on screen; the arrow moves along its edge to keep pointing at the target.
function placeCard(rect, dir, beside, cardHeight) {
    const maxLeft = window.innerWidth - CARD_WIDTH - 8
    if (beside) {
        const left = dir === 'rtl' ? rect.left - CARD_WIDTH - GAP : rect.right + GAP
        const middle = rect.top + rect.height / 2
        const top = clamp(middle - ARROW_OFFSET, 8, window.innerHeight - cardHeight - 8)
        return { side: dir === 'rtl' ? 'right' : 'left', top, left: clamp(left, 8, maxLeft), arrowTop: clamp(middle - top, 14, cardHeight - 14) }
    }
    const left = dir === 'rtl' ? rect.right - CARD_WIDTH : rect.left
    const arrowFromStart = dir === 'rtl' ? rect.right - rect.width / 2 : rect.left + rect.width / 2
    const cardLeft = clamp(left, 8, maxLeft)
    return { side: 'top', top: rect.bottom + GAP, left: cardLeft, arrowLeft: arrowFromStart - cardLeft }
}

export default function Spotlight() {
    const { t, dir } = useTranslation()
    const navigate = useNavigate()
    const [announcement, setAnnouncement] = useState(null)
    const [place, setPlace] = useState(null)
    const cardRef = useRef(null)

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        const next = nextAnnouncement(user.role)
        if (!next) return
        const timer = setTimeout(() => setAnnouncement(next), SHOW_AFTER_MS)
        return () => clearTimeout(timer)
    }, [])

    const measure = useCallback(() => {
        if (!announcement) return
        const beside = visibleTarget(announcement.target)
        const target = beside ?? visibleTarget(announcement.mobileTarget)
        if (!target) return setPlace(null)
        const rect = target.getBoundingClientRect()
        const cardHeight = cardRef.current?.offsetHeight ?? 180
        setPlace({ rect, mobile: !beside, ...placeCard(rect, dir, Boolean(beside), cardHeight) })
    }, [announcement, dir])

    useLayoutEffect(() => {
        if (!announcement) return
        visibleTarget(announcement.target)?.scrollIntoView({ block: 'nearest' })
        measure()
        // The page keeps settling after it loads (sidebar footer, data), so follow size changes too.
        const observer = new ResizeObserver(measure)
        observer.observe(document.body)
        document.querySelectorAll('aside, nav').forEach(el => observer.observe(el))
        window.addEventListener('resize', measure)
        window.addEventListener('scroll', measure, true)
        return () => {
            observer.disconnect()
            window.removeEventListener('resize', measure)
            window.removeEventListener('scroll', measure, true)
        }
    }, [announcement, measure])

    // First paint used a guessed card height; place it again with the real one.
    useLayoutEffect(() => {
        if (place && cardRef.current) measure()
    }, [Boolean(place)]) // eslint-disable-line react-hooks/exhaustive-deps

    const close = useCallback(() => {
        markSeen(announcement.id)
        setAnnouncement(null)
    }, [announcement])

    useEffect(() => {
        if (!announcement) return
        const onKey = (e) => e.key === 'Escape' && close()
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [announcement, close])

    if (!announcement || !place) return null

    const text = (key) => t(`${announcement.textKey}.${key}`)
    const { rect } = place
    const arrowStyle = place.side === 'top'
        ? { top: -6, left: place.arrowLeft - 6 }
        : { top: place.arrowTop - 6, [place.side === 'right' ? 'right' : 'left']: -6 }

    // Rendered into <body> so the page's own layout (margins, transforms) can't shift it.
    return createPortal(
        <>
            <div className="fixed inset-0 z-[60]" onClick={close} aria-hidden="true" />
            <div
                className="fixed z-[61] rounded-lg ring-2 ring-blue-500 pointer-events-none"
                style={{ top: rect.top - 4, left: rect.left - 4, width: rect.width + 8, height: rect.height + 8, boxShadow: '0 0 0 9999px rgb(0 0 0 / 0.45)' }}
                aria-hidden="true"
            />
            <div
                ref={cardRef}
                role="dialog"
                aria-labelledby="spotlight-title"
                className="fixed z-[62] bg-white text-gray-900 rounded-xl shadow-2xl p-4"
                style={{ top: place.top, left: place.left, width: CARD_WIDTH }}
            >
                <span className="absolute w-3 h-3 bg-white rotate-45" style={arrowStyle} aria-hidden="true" />
                <p className="text-xs font-semibold text-blue-600 mb-1">✨ {text('badge')}</p>
                <p id="spotlight-title" className="font-semibold mb-1">{text('title')}</p>
                <p className="text-sm text-gray-600 mb-3">{text(place.mobile ? 'bodyMobile' : 'body')}</p>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => { close(); navigate(announcement.to) }}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                        {text('show')}
                    </button>
                    <button
                        type="button"
                        onClick={close}
                        className="px-3 py-1.5 border border-gray-300 text-gray-700 hover:bg-gray-100 text-sm font-medium rounded-lg transition-colors"
                    >
                        {text('later')}
                    </button>
                </div>
            </div>
        </>,
        document.body,
    )
}
