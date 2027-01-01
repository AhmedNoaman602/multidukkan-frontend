// Unsaved new-invoice and new-purchase forms, kept in sessionStorage while the tab is open.

export function readDraft(key, storage = globalThis.sessionStorage) {
    try { return JSON.parse(storage.getItem(key)) || {} }
    catch { return {} }
}

export const draftItemCount = (draft) => (Array.isArray(draft?.items) ? draft.items.length : 0)

// A draft's date only comes back together with its items, which the draft bar shows,
// so an old date is never restored on its own.
export const draftDate = (draft, today) => (draftItemCount(draft) > 0 && draft.orderDate) || today

// A modal's draft holds only the fields that differ from its starting values.
export const changedFields = (values, start) => Object.fromEntries(
    Object.entries(values).filter(([field, value]) => JSON.stringify(value) !== JSON.stringify(start[field])),
)
