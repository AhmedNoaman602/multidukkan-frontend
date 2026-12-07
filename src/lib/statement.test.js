import { test } from 'node:test'
import assert from 'node:assert/strict'
import { balanceSide, periodRange } from './statement.js'

test('a positive balance is owed by the customer', () => {
    assert.deepEqual(balanceSide('3080.00'), { amount: 3080, side: 'debit' })
})

test('a negative balance is the customer\'s credit', () => {
    assert.deepEqual(balanceSide('-282.00'), { amount: 282, side: 'credit' })
})

test('zero, and anything that rounds to zero, has no side', () => {
    assert.deepEqual(balanceSide('0.00'), { amount: 0, side: null })
    assert.deepEqual(balanceSide(-0.004), { amount: 0, side: null })
})

test('this month runs from the 1st to today', () => {
    assert.deepEqual(periodRange('month', '2026-12-06'), { from: '2026-12-01', to: '2026-12-06' })
})

test('last month is the whole previous month, across a year end too', () => {
    assert.deepEqual(periodRange('lastMonth', '2026-12-06'), { from: '2026-11-01', to: '2026-11-30' })
    assert.deepEqual(periodRange('lastMonth', '2027-01-15'), { from: '2026-12-01', to: '2026-12-31' })
    assert.deepEqual(periodRange('lastMonth', '2028-03-01'), { from: '2028-02-01', to: '2028-02-29' })
})

test('this year runs from 1 January to today, like the server default', () => {
    assert.deepEqual(periodRange('year', '2026-12-06'), { from: '2026-01-01', to: '2026-12-06' })
})
