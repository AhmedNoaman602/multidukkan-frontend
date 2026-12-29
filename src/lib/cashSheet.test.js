import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
    addRow, afterSheetError, chooseDate, emptyEntry, entryProblem, isLocked, methodTotals, newSheet,
    readSheetDraft, removeRow, sheetRequest, sheetTotal, startSaving, updateRow,
} from './cashSheet.js'
import { SHEET_KINDS } from '../components/cash-sheets/kinds.js'

let n = 0
const id = () => `id-${++n}`
const hassan = { id: 7, name: 'حسن' }
const mona = { id: 9, name: 'منى' }
const { customers, suppliers } = SHEET_KINDS
const entry = (fields = {}) => ({ ...emptyEntry(), party: hassan, amount: '100', ...fields })
const row = (fields = {}) => ({ ...addRow([], entry(), id)[0], ...fields })
const err = (status, data = {}) => (status === null ? { message: 'Network Error' } : { response: { status, data } })

test('a half typed payment comes back from the draft', () => {
    const typed = { party: mona, amount: '500', method: 'instapay' }
    const back = readSheetDraft({ rows: [], sheet: newSheet('2026-12-29'), entry: typed, editingId: null }, '2026-12-29')
    assert.deepEqual(back.entry, typed)
    assert.equal(back.editingId, null)
})

test('a payment that was being edited comes back as an edit, not as a new payment', () => {
    const rows = [row(), row()]
    const typed = { party: mona, amount: '90', method: 'cash' }
    const draft = { rows, sheet: newSheet('2026-12-29'), entry: typed, editingId: rows[0].id }
    assert.equal(readSheetDraft(draft, '2026-12-29').editingId, rows[0].id)
    assert.equal(readSheetDraft({ ...draft, editingId: 'gone' }, '2026-12-29').editingId, null)
})

test('a draft without a typed payment starts empty, with the last method used', () => {
    const rows = [row({ method: 'instapay' })]
    assert.deepEqual(readSheetDraft({ rows }, '2026-12-29').entry, emptyEntry('instapay'))
    assert.deepEqual(readSheetDraft(null, '2026-12-29').entry, emptyEntry())
})

test('an entry needs a customer or supplier, an amount above zero and a known method', () => {
    assert.equal(entryProblem(emptyEntry()), 'party')
    assert.equal(entryProblem(entry({ amount: '' })), 'amount')
    assert.equal(entryProblem(entry({ amount: '0' })), 'amount')
    assert.equal(entryProblem(entry({ method: 'credit' })), 'method')
    assert.equal(entryProblem(entry({ method: 'vodafone_cash' })), null)
})

test('an added entry becomes a row at the end of the sheet', () => {
    const rows = addRow([row()], entry({ amount: '250', method: 'instapay' }), id)
    assert.equal(rows.length, 2)
    assert.deepEqual(
        { amount: rows[1].amount, method: rows[1].method, message: rows[1].message },
        { amount: '250', method: 'instapay', message: null },
    )
})

test('editing a row changes it and clears the server message it had', () => {
    const refused = row({ message: 'المبلغ أكبر من المسموح' })
    const after = updateRow([row(), refused], refused.id, entry({ amount: '300' }))
    assert.equal(after[1].amount, '300')
    assert.equal(after[1].message, null)
})

test('a row can be removed', () => {
    const first = row()
    const second = row()
    assert.deepEqual(removeRow([first, second], first.id), [second])
})

test('the totals add every row, and per method in a fixed order', () => {
    const rows = [
        row({ amount: '500', method: 'instapay' }),
        row({ amount: '250.5', method: 'cash' }),
        row({ amount: '100', method: 'cash' }),
    ]
    assert.equal(sheetTotal(rows), 850.5)
    assert.deepEqual(methodTotals(rows), [
        { method: 'cash', total: 350.5 },
        { method: 'instapay', total: 500 },
    ])
    assert.deepEqual(methodTotals([]), [])
})

test('the whole sheet is one request: the date always, the lines in typed order, rounded to piasters', () => {
    const rows = [row({ amount: '120.555', method: 'instapay' }), row({ party: mona, amount: '50' })]
    const sheet = { status: 'saving', key: 'k-1', date: '2026-12-20' }
    assert.deepEqual(sheetRequest(rows, sheet, customers), {
        url: '/cash-sheets',
        body: {
            sheet_date: '2026-12-20',
            lines: [
                { customer_id: 7, amount: 120.56, method: 'instapay' },
                { customer_id: 9, amount: 50, method: 'cash' },
            ],
        },
        key: 'k-1',
    })
})

test('a suppliers sheet goes to its own address with supplier ids', () => {
    const request = sheetRequest([row()], { status: 'saving', key: 'k-1', date: '2026-12-20' }, suppliers)
    assert.equal(request.url, '/supplier-sheets')
    assert.deepEqual(request.body.lines, [{ supplier_id: 7, amount: 100, method: 'cash' }])
})

test('saving locks the sheet and keeps the key it already had', () => {
    const first = startSaving(newSheet('2026-12-20'), () => 'k-1')
    assert.deepEqual(first, { status: 'saving', key: 'k-1', date: '2026-12-20' })
    assert.equal(isLocked(first), true)
    assert.equal(startSaving({ ...first, status: 'uncertain' }, () => 'k-2').key, 'k-1')
    assert.equal(isLocked(newSheet('2026-12-20')), false)
})

test('no clear reply keeps the key, the date and every row, so the retry cannot pay twice', () => {
    const rows = [row()]
    const sheet = { status: 'saving', key: 'k-1', date: '2026-12-18' }
    for (const failure of [err(null), err(500), err(503)]) {
        const after = afterSheetError(rows, sheet, failure)
        assert.deepEqual(after.sheet, { status: 'uncertain', key: 'k-1', date: '2026-12-18' })
        assert.equal(after.rows, rows)
        assert.equal(after.message, null)
    }
})

test('a 409 stays uncertain with the server message: the key is never swapped', () => {
    const after = afterSheetError([row()], { status: 'saving', key: 'k-1', date: '2026-12-18' }, err(409, { message: 'x' }))
    assert.equal(after.sheet.status, 'uncertain')
    assert.equal(after.sheet.key, 'k-1')
    assert.equal(after.message, 'x')
})

test('a 422 unlocks the sheet, drops the key and puts each line error on its row', () => {
    const rows = [row({ message: 'old' }), row(), row()]
    const after = afterSheetError(rows, { status: 'saving', key: 'k-1', date: '2026-12-18' }, err(422, {
        message: 'x',
        errors: { 'lines.2.amount': ['لا يمكن أن يدفع الزبون النقدي أكثر من المطلوب'] },
    }))
    assert.deepEqual(after.sheet, { status: 'editing', key: null, date: '2026-12-18' })
    assert.deepEqual(after.rows.map(r => r.message), [null, null, 'لا يمكن أن يدفع الزبون النقدي أكثر من المطلوب'])
    assert.equal(after.dateError, null)
    assert.equal(after.message, null)
})

test('a 422 on the date goes under the date box, any other one is shown as a message', () => {
    const sheet = { status: 'saving', key: 'k-1', date: '2026-09-01' }
    const dated = afterSheetError([row()], sheet, err(422, { message: 'x', errors: { sheet_date: ['قبل بداية المحل'] } }))
    assert.equal(dated.dateError, 'قبل بداية المحل')
    assert.equal(dated.message, null)

    const tooMany = afterSheetError([row()], sheet, err(422, { message: 'x', errors: { lines: ['الحد الأقصى 200'] } }))
    assert.equal(tooMany.message, 'الحد الأقصى 200')
})

test('any other refusal saved nothing: the sheet unlocks with the server message', () => {
    const after = afterSheetError([row()], { status: 'saving', key: 'k-1', date: '2026-12-18' }, err(403, { message: 'غير مسموح' }))
    assert.deepEqual(after.sheet, { status: 'editing', key: null, date: '2026-12-18' })
    assert.equal(after.message, 'غير مسموح')
})

test('a reloaded draft keeps its rows; a sheet caught mid-save comes back uncertain with its key and date', () => {
    const rows = [row()]
    assert.deepEqual(
        readSheetDraft({ rows, sheet: { status: 'saving', key: 'k-1', date: '2026-12-18' } }, '2026-12-20'),
        { rows, sheet: { status: 'uncertain', key: 'k-1', date: '2026-12-18' }, entry: emptyEntry(), editingId: null },
    )
    assert.deepEqual(
        readSheetDraft({ rows, sheet: { status: 'uncertain', key: 'k-1', date: '2026-12-18' } }, '2026-12-20').sheet,
        { status: 'uncertain', key: 'k-1', date: '2026-12-18' },
    )
})

test('a draft typed before suppliers had sheets still opens, and its retry sends the same request', () => {
    const old = { rows: [{ id: 'a', customer: hassan, amount: '100', method: 'cash', message: null }], sheet: { status: 'uncertain', key: 'k-1', date: '2026-12-18' } }
    const { rows, sheet } = readSheetDraft(old, '2026-12-20')
    assert.deepEqual(rows, [{ id: 'a', party: hassan, amount: '100', method: 'cash', message: null }])
    assert.deepEqual(sheetRequest(rows, sheet, customers), {
        url: '/cash-sheets',
        body: { sheet_date: '2026-12-18', lines: [{ customer_id: 7, amount: 100, method: 'cash' }] },
        key: 'k-1',
    })
})

test('a date the user picked is kept, with payments or without', () => {
    const sheet = chooseDate(newSheet('2026-12-20'), '2026-12-18')
    assert.equal(sheet.date, '2026-12-18')
    assert.deepEqual(readSheetDraft({ rows: [], sheet }, '2026-12-21').sheet, sheet)
    assert.deepEqual(readSheetDraft({ rows: [row()], sheet }, '2026-12-21').sheet, sheet)
})

test('a picked date survives a lost reply and then a refusal', () => {
    const sent = startSaving(chooseDate(newSheet('2026-12-20'), '2026-12-18'), () => 'k-1')
    const back = readSheetDraft({ rows: [row()], sheet: sent }, '2026-12-21')
    const refused = afterSheetError(back.rows, startSaving(back.sheet), err(422, { errors: { 'lines.0.amount': ['x'] } }))
    const again = readSheetDraft({ rows: refused.rows, sheet: refused.sheet }, '2026-12-21').sheet
    assert.equal(again.date, '2026-12-18')
    assert.equal(again.status, 'editing')
})

test('a date nobody touched starts again at today', () => {
    assert.deepEqual(
        readSheetDraft({ rows: [], sheet: { status: 'editing', key: null, date: '2026-12-18' } }, '2026-12-20').sheet,
        newSheet('2026-12-20'),
    )
    assert.deepEqual(readSheetDraft({}, '2026-12-20'), { rows: [], sheet: newSheet('2026-12-20'), entry: emptyEntry(), editingId: null })
})
