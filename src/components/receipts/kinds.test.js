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

test('cancelled supplier credit stays on the row', () => {
    // Paid 150, 50 of it kept as credit, then cancelled: credit_amount no longer counts it.
    const cancelled = { credit_amount: '0.00', credit: { payment_id: 2, amount: '50.00', cancelled: true } }

    assert.equal(KINDS.suppliers.credit(cancelled), 50)
    assert.equal(KINDS.suppliers.credit({ credit: null }), 0)
})

test('every text of both sides exists in both languages', () => {
    const keys = [
        ...Object.values(KINDS).flatMap(kind => [kind.searchPlaceholder, kind.editHint, kind.fromSheet]),
        ...['refunded', 'cancelled'].map(edit_blocked => KINDS.customers.blocked({ edit_blocked })),
        KINDS.suppliers.blocked(),
        'suppliers.receipts.keptAsCredit',
        'suppliers.receipts.pieceCancelled',
    ]
    for (const lang of ['ar', 'en']) {
        for (const key of keys) assert.equal(typeof text(lang, key), 'string', `${lang} ${key}`)
    }
})
