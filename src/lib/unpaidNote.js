// The note about invoices a payment correction left unpaid. Closing it is remembered per device
// by invoice, so it comes back only when another invoice is affected. Orders and purchases can
// have the same id, so each side has its own list.

const KEYS = {
    customers: 'closed_unpaid_notes',
    suppliers: 'closed_unpaid_purchase_notes',
}

export const affectedIds = orders => orders.filter(order => order.unpaid_after_correction).map(order => order.id)

export function readClosed(of, storage = globalThis.localStorage) {
    try {
        const closed = JSON.parse(storage.getItem(KEYS[of]))
        return Array.isArray(closed) ? closed : []
    } catch {
        return []
    }
}

export function closeNote(of, ids, storage = globalThis.localStorage) {
    const closed = [...new Set([...readClosed(of, storage), ...ids])]
    storage.setItem(KEYS[of], JSON.stringify(closed))
    return closed
}

export const showsNote = (ids, closed) => ids.some(id => !closed.includes(id))
