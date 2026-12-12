import { test } from 'node:test'
import assert from 'node:assert/strict'
import { draftDate, draftItemCount, readDraft } from './draft.js'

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
