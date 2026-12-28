import { test } from 'node:test'
import assert from 'node:assert/strict'
import arCommon from '../../i18n/ar/common.js'
import arCustomers from '../../i18n/ar/customers.js'
import arSuppliers from '../../i18n/ar/suppliers.js'
import enCommon from '../../i18n/en/common.js'
import enCustomers from '../../i18n/en/customers.js'
import enSuppliers from '../../i18n/en/suppliers.js'
import { KINDS } from './kinds.js'

const LANGUAGES = {
    ar: { common: arCommon, customers: arCustomers, suppliers: arSuppliers },
    en: { common: enCommon, customers: enCustomers, suppliers: enSuppliers },
}
const text = (lang, key) => key.split('.').reduce((node, part) => node?.[part], LANGUAGES[lang])

// Paid 150: 100 on a purchase and 50 kept as credit, then the credit was cancelled.
const creditCancelled = {
    amount: '150.00',
    reversed_amount: '50.00',
    credit_amount: '0.00',
    credit: { payment_id: 2, amount: '50.00', cancelled: true },
}

test('cancelled supplier credit stays on the row', () => {
    assert.equal(KINDS.suppliers.credit(creditCancelled), 50)
    assert.equal(KINDS.suppliers.credit({ credit: null }), 0)
})

test('a supplier payment says whether all of it or part of it was cancelled', () => {
    assert.equal(KINDS.suppliers.blocked(creditCancelled), 'suppliers.receipts.blocked.partlyCancelled')
    assert.equal(KINDS.suppliers.blocked({ ...creditCancelled, reversed_amount: '150.00' }), 'suppliers.receipts.blocked.cancelled')
})

test('every text of both sides exists in both languages', () => {
    const keys = [
        ...Object.values(KINDS).flatMap(kind => [kind.searchPlaceholder, kind.editHint, kind.fromSheet]),
        ...['refunded', 'cancelled'].map(edit_blocked => KINDS.customers.blocked({ edit_blocked })),
        'suppliers.receipts.blocked.cancelled',
        'suppliers.receipts.blocked.partlyCancelled',
        'suppliers.receipts.keptAsCredit',
        'suppliers.receipts.pieceCancelled',
    ]
    for (const lang of ['ar', 'en']) {
        for (const key of keys) assert.equal(typeof text(lang, key), 'string', `${lang} ${key}`)
    }
})
