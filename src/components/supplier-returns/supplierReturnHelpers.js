export const SETTLEMENT = [
    ['offset_amount', 'offset'],
    ['cash_amount', 'cash'],
    ['credit_amount', 'credit'],
]

export function settledParts(ret) {
    return SETTLEMENT.filter(([field]) => Number(ret[field]) > 0)
}

export function itemCount(ret) {
    return ret.items.reduce((count, item) => count + Number(item.quantity), 0)
}
