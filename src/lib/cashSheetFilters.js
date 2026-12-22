// The date filter of the saved cash sheets list, turned into GET /cash-sheets params.
// Month comes from <input type="month"> ("2026-03"), so no list of years is needed.

import { todayDate } from './paymentDate.js'

export const FILTER_MODES = ['all', 'today', 'exact', 'range', 'month']

export const emptyFilter = () => ({ mode: 'all', date: '', from: '', to: '', month: '' })

export const isFiltered = (filter) => filter.mode !== 'all'

export function filterParams(filter, page, today = todayDate()) {
    const params = { page }

    if (filter.mode === 'today') params.date_exact = today
    if (filter.mode === 'exact' && filter.date) params.date_exact = filter.date
    if (filter.mode === 'range') {
        if (filter.from) params.date_from = filter.from
        if (filter.to) params.date_to = filter.to
    }
    if (filter.mode === 'month' && /^\d{4}-\d{2}$/.test(filter.month)) {
        const [year, month] = filter.month.split('-').map(Number)
        Object.assign(params, { year, month })
    }

    return params
}
