import { test } from 'node:test'
import assert from 'node:assert/strict'
import arCustomers from '../i18n/ar/customers.js'
import enCustomers from '../i18n/en/customers.js'
import { pluralForm } from './receipts.js'
import { affectedIds, closeNote, readClosed, showsNote } from './unpaidNote.js'

const fakeStorage = (value = null) => ({
    value,
    getItem() { return this.value },
    setItem(_, next) { this.value = next },
})

test('only the marked invoices are on the note; a supplier order has no mark', () => {
    assert.deepEqual(affectedIds([{ id: 1, unpaid_after_correction: true }, { id: 2, unpaid_after_correction: false }, { id: 3 }]), [1])
})

test('no affected invoice means no note', () => {
    assert.equal(showsNote([], []), false)
})

test('a closed note stays closed, also when one of its invoices is paid', () => {
    const storage = fakeStorage()
    closeNote([1, 2], storage)

    assert.equal(showsNote([1, 2], readClosed(storage)), false)
    assert.equal(showsNote([2], readClosed(storage)), false)
})

test('another affected invoice brings the note back', () => {
    const storage = fakeStorage()
    closeNote([1], storage)

    assert.equal(showsNote([1, 2], readClosed(storage)), true)
})

test('closing twice keeps one entry per invoice, and the notes closed before', () => {
    const storage = fakeStorage()
    closeNote([1, 2], storage)

    assert.deepEqual(closeNote([2, 3], storage), [1, 2, 3])
    assert.deepEqual(readClosed(storage), [1, 2, 3])
})

test('broken or missing storage counts as nothing closed', () => {
    for (const value of [null, 'not json', '{"a":1}']) assert.deepEqual(readClosed(fakeStorage(value)), [])
})

test('every invoice count has a note in both languages', () => {
    for (const count of [1, 2, 3, 10, 11, 99, 100, 101, 102]) {
        assert.equal(typeof arCustomers.balance.unpaidAfterCorrection[pluralForm(count, 'ar')], 'string', `ar ${count}`)
        assert.equal(typeof enCustomers.balance.unpaidAfterCorrection[pluralForm(count, 'en')], 'string', `en ${count}`)
    }
})
