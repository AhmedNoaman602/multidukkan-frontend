// Who a statement is for. The API keeps the ledger's direction for both, so the party says which
// ledger side prints in the له column (owedToThem) and which in عليه (owedByThem). A positive
// balance is a debit for both: owed by the customer, owed to the supplier.
export const STATEMENT_PARTIES = {
    customer: {
        name: 'customer',
        ns: 'customers',
        owedToThem: 'credit',
        owedByThem: 'debit',
        summary: ['sales', 'cancelled', 'returns', 'received', 'paid_out'],
    },
    supplier: {
        name: 'supplier',
        ns: 'suppliers',
        owedToThem: 'debit',
        owedByThem: 'credit',
        summary: ['purchases', 'cancelled', 'returns', 'paid', 'received'],
    },
}

// A signed balance (positive = a debit) as an amount and a ledger side, for "3,080.00 عليه".
export function balanceSide(value) {
    const amount = Math.round(Number(value) * 100) / 100

    if (!amount) return { amount: 0, side: null }

    return { amount: Math.abs(amount), side: amount > 0 ? 'debit' : 'credit' }
}

// Which printed word a ledger side gets on this party's statement: 'owedToThem' (له) or 'owedByThem' (عليه).
export function sideLabel(party, side) {
    if (!side) return null
    return side === party.owedToThem ? 'owedToThem' : 'owedByThem'
}

// From/to (YYYY-MM-DD) for a period button, counted from today's date string.
export function periodRange(period, today) {
    const [year, month] = today.split('-').map(Number)
    const pad = n => String(n).padStart(2, '0')

    if (period === 'month') return { from: `${year}-${pad(month)}-01`, to: today }

    if (period === 'lastMonth') {
        const lastYear = month === 1 ? year - 1 : year
        const last = month === 1 ? 12 : month - 1
        const days = new Date(Date.UTC(lastYear, last, 0)).getUTCDate()

        return { from: `${lastYear}-${pad(last)}-01`, to: `${lastYear}-${pad(last)}-${pad(days)}` }
    }

    return { from: `${year}-01-01`, to: today }
}

export function statementError(error, t, party) {
    if (error?.response?.status === 403) return t(`${party.ns}.statement.forbidden`)
    if (error?.response?.status === 422) return error.response.data?.message || t(`${party.ns}.statement.loadFailed`)
    return t(`${party.ns}.statement.loadFailed`)
}
