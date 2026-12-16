import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
    addRow, afterError, afterSaved, canEdit, clearFinished, emptyEntry, entryProblem, methodTotals,
    paymentRequest, removeRow, rowsToSend, saveSummary, sheetTotal, updateRow, withKey,
} from './cashSheet.js'

let n = 0
const id = () => `id-${++n}`
const hassan = { id: 7, name: 'حسن' }
const entry = (fields = {}) => ({ ...emptyEntry(), customer: hassan, amount: '100', ...fields })
const row = (fields = {}) => ({ ...addRow([], entry(), id)[0], ...fields })
const err = (status, message) => (status === null ? { message: 'Network Error' } : { response: { status, data: { message } } })

test('an entry needs a customer, an amount above zero and a known method', () => {
    assert.equal(entryProblem(emptyEntry()), 'customer')
    assert.equal(entryProblem(entry({ amount: '' })), 'amount')
    assert.equal(entryProblem(entry({ amount: '0' })), 'amount')
    assert.equal(entryProblem(entry({ method: 'credit' })), 'method')
    assert.equal(entryProblem(entry({ method: 'vodafone_cash' })), null)
})

test('an added entry becomes a draft row at the end of the sheet', () => {
    const rows = addRow([row()], entry({ amount: '250', method: 'instapay' }), id)
    assert.equal(rows.length, 2)
    assert.deepEqual(
        { amount: rows[1].amount, method: rows[1].method, status: rows[1].status, key: rows[1].key },
        { amount: '250', method: 'instapay', status: 'draft', key: null },
    )
})

test('editing changes a draft or refused row, and a refused row goes back to draft', () => {
    const draft = row()
    const failed = row({ status: 'failed', message: 'x' })
    const saved = row({ status: 'saved' })
    const after = updateRow([draft, failed, saved], failed.id, entry({ amount: '300' }))
    assert.equal(after[1].amount, '300')
    assert.equal(after[1].status, 'draft')
    assert.equal(after[1].message, null)

    assert.equal(updateRow([draft], draft.id, entry({ amount: '5' }))[0].amount, '5')
    assert.deepEqual(updateRow([saved], saved.id, entry({ amount: '5' })), [saved])
})

test('only rows that are not sent yet can be removed', () => {
    const saved = row({ status: 'saved' })
    const uncertain = row({ status: 'uncertain', key: 'k' })
    const draft = row()
    assert.deepEqual(removeRow([saved, uncertain, draft], saved.id), [saved, uncertain, draft])
    assert.deepEqual(removeRow([saved, uncertain, draft], uncertain.id), [saved, uncertain, draft])
    assert.deepEqual(removeRow([saved, uncertain, draft], draft.id), [saved, uncertain])
})

test('the totals add every row, and per method in a fixed order', () => {
    const rows = [
        row({ amount: '500', method: 'instapay' }),
        row({ amount: '250.5', method: 'cash', status: 'saved' }),
        row({ amount: '100', method: 'cash' }),
    ]
    assert.equal(sheetTotal(rows), 850.5)
    assert.deepEqual(methodTotals(rows), [
        { method: 'cash', total: 350.5 },
        { method: 'instapay', total: 500 },
    ])
    assert.deepEqual(methodTotals([]), [])
})

test('save sends the rows that are not done yet, in the order they were typed', () => {
    const rows = [
        row({ amount: '100' }),
        row({ amount: '200', status: 'saved' }),
        row({ amount: '300', status: 'failed' }),
        row({ amount: '400', status: 'uncertain', key: 'k-4' }),
        row({ amount: '500', status: 'alreadySaved' }),
    ]
    assert.deepEqual(rowsToSend(rows).map(r => r.amount), ['100', '300', '400'])
})

test('a row becomes one auto payment with its own key, rounded to piasters', () => {
    const sent = withKey(row({ amount: '120.555', method: 'instapay' }), () => 'k-1')
    assert.deepEqual(paymentRequest(sent), {
        url: '/payments/auto',
        body: { customer_id: 7, amount: 120.56, method: 'instapay' },
        key: 'k-1',
    })
})

test('a row keeps its key until a reply settles it', () => {
    const first = withKey(row(), () => 'k-1')
    assert.equal(withKey(first, () => 'k-2').key, 'k-1')
})

test('a saved row locks and drops its key', () => {
    const saved = afterSaved(withKey(row(), () => 'k-1'))
    assert.equal(saved.status, 'saved')
    assert.equal(saved.key, null)
    assert.equal(canEdit(saved), false)
})

test('no clear reply keeps the key and locks the row, so the retry cannot pay twice', () => {
    const sent = withKey(row(), () => 'k-1')
    for (const failure of [err(null), err(500), err(503)]) {
        const after = afterError(sent, failure)
        assert.equal(after.status, 'uncertain')
        assert.equal(after.key, 'k-1')
        assert.equal(canEdit(after), false)
    }
})

test('a refusal unlocks the row with the server message and a fresh key next time', () => {
    const after = afterError(withKey(row(), () => 'k-1'), err(422, 'المبلغ أكبر من المسموح'))
    assert.equal(after.status, 'failed')
    assert.equal(after.key, null)
    assert.equal(after.message, 'المبلغ أكبر من المسموح')
    assert.equal(canEdit(after), true)
})

test('409 means the earlier attempt was saved: the row locks as already saved', () => {
    const after = afterError(withKey(row(), () => 'k-1'), err(409, 'x'))
    assert.equal(after.status, 'alreadySaved')
    assert.equal(canEdit(after), false)
})

test('the summary counts rows that were sent, how many are saved, and the saved amount', () => {
    const rows = [
        row({ amount: '100', status: 'saved' }),
        row({ amount: '50.5', status: 'alreadySaved' }),
        row({ amount: '999', status: 'failed' }),
        row({ amount: '999', status: 'uncertain' }),
        row({ amount: '999' }),
    ]
    assert.deepEqual(saveSummary(rows), { saved: 2, total: 4, amount: 150.5 })
})

test('after saving, finished rows leave the sheet but anything not saved stays', () => {
    const saved = row({ status: 'saved' })
    const already = row({ status: 'alreadySaved' })
    const uncertain = row({ status: 'uncertain', key: 'k-2' })
    const failed = row({ status: 'failed' })
    assert.deepEqual(clearFinished([saved, already, uncertain, failed]), [uncertain, failed])
})
