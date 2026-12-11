// Stock locations: every store has exactly one shelf (type 'shelf'); every other
// warehouse is storage. The backend owns these rules — these helpers only order
// and pick from the list it returns.

export const isShelf = (warehouse) => warehouse?.type === 'shelf'

export const sortShelfFirst = (warehouses) =>
    [...warehouses].sort((a, b) => Number(isShelf(b)) - Number(isShelf(a)))

export const shelfIdFor = (warehouses, storeId) =>
    warehouses.find(w => isShelf(w) && w.store_id === parseInt(storeId))?.id ?? ''

// Product stock rows as the API expects them: the entered quantity and its unit (plus loose
// base units on a secondary row), never a converted amount — the server converts.
// An existing row whose quantity wasn't typed in sends no quantity, so the server leaves its
// stock alone instead of restoring the amount loaded when the page opened.
export const stockPayload = (rows, hasSecondary) => rows
    .filter(r => r.warehouse_id)
    .map(r => {
        const secondary = hasSecondary && r.unit_type === 'secondary'
        const sendQuantity = r.isNew !== false || r.quantityEdited
        return {
            warehouse_id: parseInt(r.warehouse_id),
            ...(sendQuantity && {
                quantity: parseInt(r.quantity) || 0,
                unit_type: secondary ? 'secondary' : 'base',
                ...(secondary && parseInt(r.loose_quantity) > 0 && { loose_quantity: parseInt(r.loose_quantity) }),
            }),
            ...(Number.isInteger(parseInt(r.threshold)) && { threshold: parseInt(r.threshold) }),
        }
    })

// A product's stock across every location, in base units.
export const totalStock = (stocks) => (stocks ?? []).reduce((sum, s) => sum + (Number(s.quantity) || 0), 0)
