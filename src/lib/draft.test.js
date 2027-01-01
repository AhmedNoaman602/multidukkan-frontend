import { test } from 'node:test'
import assert from 'node:assert/strict'
import { changedFields, draftDate, draftItemCount, readDraft } from './draft.js'

const storageWith = (value) => ({ getItem: () => value })

test('a saved draft is read back', () => {
    const draft = readDraft('k', storageWith(JSON.stringify({ items: [{ product_id: '1' }], orderDate: '2026-12-01' })))
    assert.equal(draftItemCount(draft), 1)
})

test('no draft or a broken one reads as empty', () => {
    assert.deepEqual(readDraft('k', storageWith(null)), {})
    assert.deepEqual(readDraft('k', storageWith('{not json')), {})
    assert.equal(draftItemCount({}), 0)
})

test('a draft with items keeps the date picked for it', () => {
    assert.equal(draftDate({ items: [{}], orderDate: '2026-12-01' }, '2026-12-12'), '2026-12-01')
})

test('a date saved without items is not restored: the form starts at today', () => {
    assert.equal(draftDate({ items: [], orderDate: '2026-12-01' }, '2026-12-12'), '2026-12-12')
    assert.equal(draftDate({}, '2026-12-12'), '2026-12-12')
})

test('a draft with items but no date starts at today', () => {
    assert.equal(draftDate({ items: [{}] }, '2026-12-12'), '2026-12-12')
})

test('a modal draft keeps only what was changed', () => {
    const start = { amount: '', method: 'cash', items: [] }
    assert.deepEqual(changedFields({ amount: '50', method: 'cash', items: [] }, start), { amount: '50' })
    assert.deepEqual(changedFields({ ...start, items: [{ id: 1 }] }, start), { items: [{ id: 1 }] })
})

test('a modal put back to its starting values has no draft', () => {
    const start = { amount: '', method: 'cash' }
    assert.deepEqual(changedFields({ amount: '', method: 'cash' }, start), {})
})

test('an emptied box counts as changed', () => {
    assert.deepEqual(changedFields({ notes: '' }, { notes: 'old' }), { notes: '' })
})

test('an untouched date follows the day the modal is opened, a picked one stays', () => {
    const typed = changedFields({ amount: '50', date: '2026-12-31' }, { amount: '', date: '2026-12-31' })
    assert.deepEqual({ date: '2027-01-01', ...typed }, { date: '2027-01-01', amount: '50' })

    const picked = changedFields({ amount: '', date: '2026-12-30' }, { amount: '', date: '2026-12-31' })
    assert.equal({ date: '2027-01-01', ...picked }.date, '2026-12-30')
})
