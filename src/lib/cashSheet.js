// The daily payment sheet: payments are typed one at a time in an entry line, collected in a list,
// and the whole sheet is saved in one POST with one Idempotency-Key: every line or none.
// `party` is who the payment is with: a customer or a supplier.

import { isUncertainFailure, randomKey } from './paymentAttempt.js'
import { roundTotal } from './money.js'

export const PAYMENT_METHODS = ['cash', 'bank_transfer', 'instapay', 'vodafone_cash', 'orange_cash', 'check']

export const emptyEntry = (method = 'cash') => ({ party: null, amount: '', method })

// Where a tab's unsaved sheet waits in sessionStorage; the saved-sheets list reads it too.
export const draftKey = (tabId) => `cashSheet:${tabId}`

const amountOf = (row) => Number(row.amount)

export function entryProblem(entry) {
    if (!entry.party) return 'party'
    if (!(amountOf(entry) > 0)) return 'amount'
    if (!PAYMENT_METHODS.includes(entry.method)) return 'method'
    return null
}

// A row's message is the server's reason for refusing that line.
const fromEntry = (entry) => ({ party: entry.party, amount: entry.amount, method: entry.method })

export const addRow = (rows, entry, newId = randomKey) =>
    [...rows, { id: newId(), ...fromEntry(entry), message: null }]

export const updateRow = (rows, id, entry) =>
    rows.map(row => (row.id === id ? { ...row, ...fromEntry(entry), message: null } : row))

export const removeRow = (rows, id) => rows.filter(row => row.id !== id)

export const sheetTotal = (rows) => roundTotal(rows.reduce((sum, row) => sum + amountOf(row), 0))

// One total per method, in the order of PAYMENT_METHODS, so the cash can be counted against "cash".
export function methodTotals(rows) {
    return PAYMENT_METHODS
        .map(method => ({ method, total: sheetTotal(rows.filter(row => row.method === method)) }))
        .filter(({ total }) => total > 0)
}

// editing: rows can change · saving: sent, waiting · uncertain: no clear reply, so the rows, the date
// and the key stay locked and the retry sends the very same request.
export const newSheet = (date) => ({ status: 'editing', key: null, date })

// A date the user picked is theirs: it stays until the sheet is saved, whatever day it is.
export const chooseDate = (sheet, date) => ({ ...sheet, date, dateChosen: true })

export const isLocked = (sheet) => sheet.status !== 'editing'

export const startSaving = (sheet, newKey = randomKey) => ({ ...sheet, status: 'saving', key: sheet.key ?? newKey() })

// The date is always sent, even today's, so a retry after midnight keeps the sheet on its own day.
export function sheetRequest(rows, sheet, { path, idField }) {
    return {
        url: path,
        body: {
            sheet_date: sheet.date,
            lines: rows.map(row => ({ [idField]: row.party.id, amount: roundTotal(amountOf(row)), method: row.method })),
        },
        key: sheet.key,
    }
}

const LINE_ERROR = /^lines\.(\d+)\./

export function afterSheetError(rows, sheet, err) {
    const data = err?.response?.data ?? {}

    if (isUncertainFailure(err) || err.response.status === 409) {
        return { rows, sheet: { ...sheet, status: 'uncertain' }, dateError: null, message: err?.response ? data.message ?? null : null }
    }

    const unlocked = { ...sheet, status: 'editing', key: null }
    if (err.response.status !== 422) {
        return { rows, sheet: unlocked, dateError: null, message: data.message ?? null }
    }

    const lineMessages = {}
    let dateError = null
    let message = null
    for (const [field, messages] of Object.entries(data.errors ?? {})) {
        const line = field.match(LINE_ERROR)
        if (line) lineMessages[line[1]] ??= messages[0]
        else if (field === 'sheet_date') dateError = messages[0]
        else message ??= messages[0]
    }

    return {
        rows: rows.map((row, index) => ({ ...row, message: lineMessages[index] ?? null })),
        sheet: unlocked,
        dateError,
        message,
    }
}

// Older drafts kept the customer under `customer`.
const fromDraft = ({ customer, ...row }) => ({ ...row, party: row.party ?? customer })

// A sheet that may already be saved comes back as it was sent. Otherwise only a date the user
// picked is kept; an untouched one follows today.
export function readSheetDraft(draft, today) {
    const rows = Array.isArray(draft?.rows) ? draft.rows.map(fromDraft) : []
    const sheet = draft?.sheet
    const unsettled = ['saving', 'uncertain'].includes(sheet?.status) && sheet.key

    const fresh = sheet?.dateChosen ? chooseDate(newSheet(today), sheet.date) : newSheet(today)

    return {
        rows,
        sheet: unsettled ? { ...sheet, status: 'uncertain' } : fresh,
        // The payment still being typed, and the row it corrects: without that row it would be added twice.
        entry: draft?.entry ? fromEntry(draft.entry) : emptyEntry(rows.at(-1)?.method),
        editingId: rows.some(row => row.id === draft?.editingId) ? draft.editingId : null,
    }
}
