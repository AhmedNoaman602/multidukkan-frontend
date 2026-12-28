import { test } from 'node:test'
import assert from 'node:assert/strict'
import arCustomers from '../i18n/ar/customers.js'
import enCustomers from '../i18n/en/customers.js'
import { editBody, isCancelled, isUnchanged, lastChanges, notCancelled, pluralForm } from './receipts.js'

const receipt = (over = {}) => ({ amount: '300.00', method: 'instapay', payment_reference: '8841', edited: null, ...over })

test('the window sends the amount as a number and the reference trimmed', () => {
    assert.deepEqual(editBody({ amount: '300.50', method: 'instapay', reference: ' 8841 ' }), {
        amount: 300.5, method: 'instapay', payment_reference: '8841',
    })
    assert.equal(editBody({ amount: '300', method: 'instapay', reference: '  ' }).payment_reference, null)
})

test('cash never keeps the reference of the method before it', () => {
    assert.equal(editBody({ amount: '300', method: 'cash', reference: '8841' }).payment_reference, null)
})

test('saving without a change is noticed, and each field counts as a change', () => {
    const same = { amount: '300', method: 'instapay', reference: '8841' }

    assert.equal(isUnchanged(receipt(), editBody(same)), true)
    assert.equal(isUnchanged(receipt(), editBody({ ...same, amount: '299' })), false)
    assert.equal(isUnchanged(receipt(), editBody({ ...same, method: 'check' })), false)
    assert.equal(isUnchanged(receipt(), editBody({ ...same, reference: '' })), false)
    assert.equal(isUnchanged(receipt({ method: 'cash', payment_reference: null }), editBody({ ...same, method: 'cash' })), true)
})

test('a supplier payment has no reference: none is sent, and that alone is not a change', () => {
    const supplierReceipt = { amount: '300.00', method: 'instapay' }
    const body = editBody({ amount: '300', method: 'instapay', reference: '' }, false)

    assert.deepEqual(body, { amount: 300, method: 'instapay' })
    assert.equal(isUnchanged(supplierReceipt, body), true)
    assert.equal(isUnchanged(supplierReceipt, { ...body, method: 'cash' }), false)
})

test('only a payment cancelled in full counts as cancelled', () => {
    assert.equal(isCancelled({ amount: '150.00', reversed_amount: '150.00' }), true)
    assert.equal(isCancelled({ amount: '150.00', reversed_amount: '100.00' }), false)
    assert.equal(isCancelled({ amount: '150.00', reversed_amount: '0.00' }), false)
    assert.equal(isCancelled(receipt()), false, 'a customer payment has no reversed amount')
})

test('the cancel window names what is still there to cancel', () => {
    assert.equal(notCancelled({ amount: '150.00', reversed_amount: '0.00' }), 150)
    assert.equal(notCancelled({ amount: '150.00', reversed_amount: '100.00' }), 50)
})

test('a payment never corrected has no last change', () => {
    assert.deepEqual(lastChanges(receipt()), [])
})

test('the last change names only what changed', () => {
    const edited = { amount: '500.00', method: 'instapay', payment_reference: '8841' }

    assert.deepEqual(lastChanges(receipt({ edited })), [{ field: 'amount', from: '500.00', to: '300.00' }])
    assert.deepEqual(lastChanges(receipt({ edited: { ...edited, amount: '300.00', payment_reference: null } })), [
        { field: 'reference', from: null, to: '8841' },
    ])
})

test('a changed method leaves the reference out', () => {
    const edited = { amount: '300.00', method: 'cash', payment_reference: null }

    assert.deepEqual(lastChanges(receipt({ edited })), [{ field: 'method', from: 'cash', to: 'instapay' }])
})

test('every invoice count has a label in both languages', () => {
    for (const count of [1, 2, 3, 10, 11, 99, 100, 101, 102]) {
        assert.equal(typeof arCustomers.receipts.invoices[pluralForm(count, 'ar')], 'string', `ar ${count}`)
        assert.equal(typeof enCustomers.receipts.invoices[pluralForm(count, 'en')], 'string', `en ${count}`)
    }
    assert.equal(arCustomers.receipts.invoices[pluralForm(2, 'ar')], 'فاتورتان')
    assert.equal(arCustomers.receipts.invoices[pluralForm(3, 'ar')], '{count} فواتير')
})
