// Turns the invoice into what a return can take back, and the backend's return preview into
// the choices the return dialog shows. The backend decides again under its locks; this only
// mirrors its answer.

export function returnableLines(order) {
    return (order?.items ?? []).map(item => {
        const returned = Number(item.returned_quantity ?? 0)

        return {
            id: item.id,
            product_name: item.product_name,
            unit_label: item.unit_label,
            quantity: Number(item.quantity),
            returned,
            remaining: Math.max(0, Number(item.quantity) - returned),
        }
    })
}

// '' and 0 mean "not this line". Returns come back in whole selling units (D34).
export function quantityError(line, raw) {
    if (raw === '' || raw === undefined || raw === null) return null

    const quantity = Number(raw)
    if (!Number.isInteger(quantity) || quantity < 0) return 'not_whole'
    if (quantity > line.remaining) return 'too_many'

    return null
}

export function returnItems(lines, quantities) {
    return lines
        .filter(line => {
            const raw = quantities[line.id]

            return quantityError(line, raw) === null && Number(raw) > 0
        })
        .map(line => ({ order_item_id: line.id, quantity: Number(quantities[line.id]) }))
}

export function settlementChoices(preview) {
    if (!preview || Number(preview.leftover) <= 0) {
        return { options: [], preselected: null, blockedReason: null }
    }

    const options = preview.settlements.map(value => ({
        value,
        disabledReason: value === 'cash' && !preview.cash_allowed ? 'staff_cash_off' : null,
    }))
    const enabled = options.filter(option => option.disabledReason === null)

    return {
        options,
        preselected: enabled.length === 1 ? enabled[0].value : null,
        blockedReason: enabled.length === 0 ? 'staff_cash_off' : null,
    }
}

export function canConfirmReturn(items, choices, selected) {
    if (items.length === 0 || choices.blockedReason) return false
    if (choices.options.length === 0) return true

    return choices.options.some(option => option.value === selected && option.disabledReason === null)
}

// A returns-list row with more than 2 items shows the newest 2 until it is expanded.
export function visibleItems(items, expanded) {
    if (expanded || items.length <= 2) return { shown: items, hidden: 0 }

    return { shown: items.slice(0, 2), hidden: items.length - 2 }
}
