// A signed balance (positive = the customer owes) as an amount and a side, for "3,080.00 عليه".
export function balanceSide(value) {
    const amount = Math.round(Number(value) * 100) / 100

    if (!amount) return { amount: 0, side: null }

    return { amount: Math.abs(amount), side: amount > 0 ? 'debit' : 'credit' }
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

export function statementError(error, t) {
    if (error?.response?.status === 403) return t('customers.statement.forbidden')
    if (error?.response?.status === 422) return error.response.data?.message || t('customers.statement.loadFailed')
    return t('customers.statement.loadFailed')
}
