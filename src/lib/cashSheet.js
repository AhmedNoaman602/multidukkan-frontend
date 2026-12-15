// The daily cash sheet: payments are typed one at a time in an entry line, collected in a list,
// and saved one by one through POST /payments/auto, each with its own Idempotency-Key.

import { isEarlierPaymentSaved, isUncertainFailure, randomKey } from './paymentAttempt.js'
import { roundTotal } from './money.js'

export const PAYMENT_METHODS = ['cash', 'bank_transfer', 'instapay', 'vodafone_cash', 'orange_cash', 'check']

// draft: in the list, not sent · failed: refused, nothing saved · uncertain: no clear reply, kept
// locked so the retry sends the same body with the same key · saved / alreadySaved: done, locked.
const EDITABLE = ['draft', 'failed']
const SENDABLE = ['draft', 'failed', 'uncertain']
const FINISHED = ['saved', 'alreadySaved']

export const emptyEntry = (method = 'cash') => ({ customer: null, amount: '', method })

export const canEdit = (row) => EDITABLE.includes(row.status)
export const isFinished = (row) => FINISHED.includes(row.status)

const amountOf = (row) => Number(row.amount)

export function entryProblem(entry) {
    if (!entry.customer) return 'customer'
    if (!(amountOf(entry) > 0)) return 'amount'
    if (!PAYMENT_METHODS.includes(entry.method)) return 'method'
    return null
}

const fromEntry = (entry) => ({ customer: entry.customer, amount: entry.amount, method: entry.method })

export const addRow = (rows, entry, newId = randomKey) =>
    [...rows, { id: newId(), ...fromEntry(entry), status: 'draft', key: null, message: null }]

// Editing a refused row puts it back to draft; it gets a fresh key when it is sent again.
export const updateRow = (rows, id, entry) =>
    rows.map(row => (row.id === id && canEdit(row) ? { ...row, ...fromEntry(entry), status: 'draft', message: null } : row))

export const removeRow = (rows, id) => rows.filter(row => row.id !== id || !canEdit(row))

export const rowsToSend = (rows) => rows.filter(row => SENDABLE.includes(row.status))

export const sheetTotal = (rows) => roundTotal(rows.reduce((sum, row) => sum + amountOf(row), 0))

// One total per method, in the order of PAYMENT_METHODS, so the cash can be counted against "cash".
export function methodTotals(rows) {
    return PAYMENT_METHODS
        .map(method => ({ method, total: sheetTotal(rows.filter(row => row.method === method)) }))
        .filter(({ total }) => total > 0)
}

export const withKey = (row, newKey = randomKey) => ({ ...row, key: row.key ?? newKey() })

export function paymentRequest(row) {
    return {
        url: '/payments/auto',
        body: { customer_id: row.customer.id, amount: roundTotal(amountOf(row)), method: row.method },
        key: row.key,
    }
}

export function afterSaved(row) {
    return { ...row, status: 'saved', key: null, message: null }
}

export function afterError(row, err) {
    if (isEarlierPaymentSaved(err)) return { ...row, status: 'alreadySaved', key: null, message: null }
    if (isUncertainFailure(err)) return { ...row, status: 'uncertain', message: null }
    return { ...row, status: 'failed', key: null, message: err?.response?.data?.message ?? null }
}

export function saveSummary(rows) {
    const sent = rows.filter(row => row.status !== 'draft')
    const finished = sent.filter(isFinished)
    return { saved: finished.length, total: sent.length, amount: sheetTotal(finished) }
}

// After saving, the sheet keeps only what is not finished, so an unsaved or uncertain payment is never lost.
export const clearFinished = (rows) => rows.filter(row => !isFinished(row))
