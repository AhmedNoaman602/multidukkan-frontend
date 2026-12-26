// The note about invoices a payment correction left unpaid. Closing it is remembered per device
// by invoice, so it comes back only when another invoice is affected.

const KEY = 'closed_unpaid_notes'

export const affectedIds = orders => orders.filter(order => order.unpaid_after_correction).map(order => order.id)

export function readClosed(storage = globalThis.localStorage) {
    try {
        const closed = JSON.parse(storage.getItem(KEY))
        return Array.isArray(closed) ? closed : []
    } catch {
        return []
    }
}

export function closeNote(ids, storage = globalThis.localStorage) {
    const closed = [...new Set([...readClosed(storage), ...ids])]
    storage.setItem(KEY, JSON.stringify(closed))
    return closed
}

export const showsNote = (ids, closed) => ids.some(id => !closed.includes(id))
