import { test } from 'node:test'
import assert from 'node:assert/strict'
import arCashSheet from '../../i18n/ar/cashSheet.js'
import arCommon from '../../i18n/ar/common.js'
import enCashSheet from '../../i18n/en/cashSheet.js'
import enCommon from '../../i18n/en/common.js'
import { methodTotals, sheetTotal } from '../../lib/cashSheet.js'
import { SHEET_KINDS, countedLines } from './kinds.js'
import { pluralForm } from '../../lib/receipts.js'
import arSheet from '../../i18n/ar/cashSheet.js'
import enSheet from '../../i18n/en/cashSheet.js'

test('the texts that count payments have a form for every number', () => {
    for (const count of [1, 2, 3, 10, 11, 100, 102, 200]) {
        for (const [lang, sheet] of [['ar', arSheet], ['en', enSheet]]) {
            const form = pluralForm(count, lang)
            assert.equal(typeof sheet.previous.draft[form], 'string', `draft ${lang} ${count}`)
            assert.equal(typeof sheet.savedAll[form], 'string', `savedAll ${lang} ${count}`)
        }
    }
    assert.match(enSheet.previous.draft[pluralForm(1, 'en')], /1 payment\b/)
    assert.match(arSheet.previous.draft[pluralForm(3, 'ar')], /دفعات/)
})

const supplierLine = (id, amount, { cancelled = false, method = 'cash' } = {}) => ({
    id,
    position: id,
    supplier: { id: 9, name: 'سمير' },
    receipt: {
        id: 40 + id,
        amount,
        method,
        reversed_amount: cancelled ? amount : '0.00',
        purchases: [{ payment_id: 70 + id, purchase_order_id: 5, invoice_number: 'PO-5', amount: '60.00', cancelled }],
        credit: { payment_id: 80 + id, amount: '40.00', cancelled },
    },
})
const customerLine = {
    id: 1,
    position: 1,
    customer: { id: 7, name: 'حسن' },
    amount: '100.00',
    credit_amount: '10.00',
    method: 'instapay',
    invoices: [
        { payment_id: 3, order_id: 8, invoice_number: '2026-008', invoice_cancelled: false, amount: '50.00', refunded_amount: '20.00' },
        { payment_id: 4, order_id: 9, invoice_number: '2026-009', invoice_cancelled: true, amount: '40.00', refunded_amount: '0.00' },
    ],
    receipt: null,
}
const read = (of, line) => SHEET_KINDS[of].readLine(line)

test('a line of either side is read into the same shape', () => {
    assert.deepEqual(
        Object.keys(read('customers', customerLine)).sort(),
        Object.keys(read('suppliers', supplierLine(1, '100.00'))).sort(),
    )
})

test('a customer line saved before receipts is read, and its cancelled invoice has no page to open', () => {
    const line = read('customers', customerLine)

    assert.deepEqual([line.name, line.amount, line.method, line.credit, line.cancelled], ['حسن', '100.00', 'instapay', 10, false])
    assert.deepEqual(line.paid.map(invoice => invoice.to), ['/orders/8', null])
    assert.deepEqual(line.paid.map(invoice => invoice.refunded), [20, 0])
})

test('a supplier line takes its amount, method and credit from the receipt', () => {
    const line = read('suppliers', supplierLine(1, '100.00', { method: 'check' }))

    assert.deepEqual([line.name, line.amount, line.method, line.credit, line.cancelled], ['سمير', '100.00', 'check', 40, false])
    assert.equal(line.paid[0].to, '/purchase-orders/5')
    assert.equal(read('suppliers', { ...supplierLine(1, '100.00'), receipt: { ...supplierLine(1, '100.00').receipt, credit: null } }).credit, 0)
})

test('a cancelled payment keeps what it had paid but leaves the totals', () => {
    const lines = [supplierLine(1, '300.00'), supplierLine(2, '100.00', { cancelled: true, method: 'check' })]
        .map(SHEET_KINDS.suppliers.readLine)

    assert.deepEqual([lines[1].cancelled, lines[1].credit, lines[1].paid[0].amount, lines[1].paid[0].to], [true, 40, '60.00', null])
    assert.equal(countedLines(lines).length, 1)
    assert.equal(sheetTotal(countedLines(lines)), 300)
    assert.deepEqual(methodTotals(countedLines(lines)), [{ method: 'cash', total: 300 }])
})

test('every text of both sides exists in both languages', () => {
    const languages = { ar: { common: arCommon, cashSheet: arCashSheet }, en: { common: enCommon, cashSheet: enCashSheet } }
    const keys = Object.values(SHEET_KINDS).flatMap(kind => [kind.party, kind.credit, kind.printTitle])

    for (const [lang, texts] of Object.entries(languages)) {
        for (const key of keys) {
            assert.equal(typeof key.split('.').reduce((node, part) => node?.[part], texts), 'string', `${lang} ${key}`)
        }
    }
})
