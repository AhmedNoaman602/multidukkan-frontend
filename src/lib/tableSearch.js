// Search and pages for a list the browser already has in full. An invoice number matches on any
// part, an amount only as a whole: 50 finds 50, not 500. The payments search on the server
// follows the same rule.

import { toWesternDigits } from './number.js'
import { matchesSearch } from './search.js'

export const PAGE_SIZE = 10

function isAmount(amount, text) {
    const typed = toWesternDigits(text).replace(/[,٬]/g, '').replace('٫', '.')
    return typed !== '' && Number(typed) === Number(amount)
}

export function searchPage(rows, { text, page, amountOf }) {
    const search = text.trim()
    const found = search === '' ? rows
        : rows.filter(row => matchesSearch(row.invoice_number, search) || isAmount(amountOf(row), search))

    // The open page can disappear when the list gets shorter.
    const lastPage = Math.max(1, Math.ceil(found.length / PAGE_SIZE))
    const shown = Math.min(page, lastPage)

    return { rows: found.slice((shown - 1) * PAGE_SIZE, shown * PAGE_SIZE), page: shown, lastPage }
}
