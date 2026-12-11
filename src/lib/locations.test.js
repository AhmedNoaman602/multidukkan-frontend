import { test } from 'node:test'
import assert from 'node:assert/strict'
import { stockPayload, totalStock } from './locations.js'

test('a threshold of 0 is sent as 0, not replaced by 10', () => {
    const [row] = stockPayload([{ warehouse_id: '3', quantity: 0, threshold: 0, isNew: true }], false)

    assert.deepEqual(row, { warehouse_id: 3, quantity: 0, unit_type: 'base', threshold: 0 })
})

test('an empty threshold is left out, so the server keeps its own value', () => {
    const [row] = stockPayload([{ warehouse_id: '3', quantity: '5', threshold: '', isNew: true }], false)

    assert.equal('threshold' in row, false)
    assert.equal(row.quantity, 5)
})

test('a quantity of 0 is sent for a new row', () => {
    const [row] = stockPayload([{ warehouse_id: '3', quantity: 0, threshold: 4, isNew: true }], false)

    assert.equal(row.quantity, 0)
    assert.equal(row.threshold, 4)
})

test('total stock adds every location', () => {
    assert.equal(totalStock([{ quantity: 12 }, { quantity: 30 }, { quantity: 0 }]), 42)
    assert.equal(totalStock([]), 0)
    assert.equal(totalStock(undefined), 0)
})
