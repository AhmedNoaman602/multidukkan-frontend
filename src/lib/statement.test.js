import { test } from 'node:test'
import assert from 'node:assert/strict'
import { STATEMENT_PARTIES, balanceSide, periodRange, sideLabel } from './statement.js'

const { customer, supplier } = STATEMENT_PARTIES

test('a customer who owes us prints as عليه, and their credit as له', () => {
    assert.equal(sideLabel(customer, balanceSide('300.00').side), 'owedByThem')
    assert.equal(sideLabel(customer, balanceSide('-50.00').side), 'owedToThem')
})

test('a supplier we owe prints as له, and our credit with them as عليه', () => {
    assert.equal(sideLabel(supplier, balanceSide('108.45').side), 'owedToThem')
    assert.equal(sideLabel(supplier, balanceSide('-300.00').side), 'owedByThem')
})

test('a supplier purchase (a debit) goes in the له column, a payment (a credit) in عليه', () => {
    assert.equal(supplier.owedToThem, 'debit')
    assert.equal(supplier.owedByThem, 'credit')
    assert.equal(customer.owedToThem, 'credit')
    assert.equal(customer.owedByThem, 'debit')
})

test('a zero balance has no side on either statement', () => {
    assert.equal(sideLabel(supplier, balanceSide('0.00').side), null)
    assert.equal(sideLabel(customer, balanceSide('0.00').side), null)
})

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
