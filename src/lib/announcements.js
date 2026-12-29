// "What's new" spotlights: each entry is shown once per device, on the dashboard,
// pointing at the element marked data-tour="<target>" (or mobileTarget when that one
// is hidden, e.g. the sidebar on a phone). Add the newest entry at the top.
// After `until` (YYYY-MM-DD, last day shown) it is no longer news and stops showing,
// even on devices that never saw it, such as a shop that signs up later.

export const ANNOUNCEMENTS = [
    {
        id: 'grey-theme-2026-12',
        roles: ['tenant_admin', 'store_manager'],
        target: 'settings',
        mobileTarget: 'menu',
        to: '/settings?tab=appearance',
        textKey: 'common.announcements.greyTheme',
        until: '2027-03-01',
    },
]

const KEY = 'seen_announcements'

export function readSeen(storage = globalThis.localStorage) {
    try {
        const seen = JSON.parse(storage.getItem(KEY))
        return Array.isArray(seen) ? seen : []
    } catch {
        return []
    }
}

export function markSeen(id, storage = globalThis.localStorage) {
    const seen = readSeen(storage)
    if (!seen.includes(id)) storage.setItem(KEY, JSON.stringify([...seen, id]))
}

export function nextAnnouncement(role, storage = globalThis.localStorage, list = ANNOUNCEMENTS, today = new Date().toLocaleDateString('en-CA')) {
    const seen = readSeen(storage)
    return list.find(a => a.roles.includes(role) && !seen.includes(a.id) && !(a.until && today > a.until)) ?? null
}
