import { test } from 'node:test'
import assert from 'node:assert/strict'
import { daysBack, needsConfirm, paidOnFor, todayDate } from './paymentDate.js'

const TODAY = '2026-12-19'

test('today is the local calendar date', () => {
    assert.equal(todayDate(new Date(2026, 11, 19, 23, 30)), '2026-12-19')
    assert.equal(todayDate(new Date(2026, 0, 3, 0, 5)), '2026-01-03')
})

test('only a past day is sent; today or nothing sends no date', () => {
    assert.equal(paidOnFor('2026-12-18', TODAY), '2026-12-18')
    assert.equal(paidOnFor(TODAY, TODAY), null)
    assert.equal(paidOnFor('', TODAY), null)
    assert.equal(paidOnFor(null, TODAY), null)
})

test('days back counts whole calendar days, across months and years', () => {
    assert.equal(daysBack(TODAY, TODAY), 0)
    assert.equal(daysBack('2026-12-18', TODAY), 1)
    assert.equal(daysBack('2026-11-30', TODAY), 19)
    assert.equal(daysBack('2025-12-19', TODAY), 365)
})

test('more than 7 days back asks for confirmation; 7 or fewer does not', () => {
    assert.equal(needsConfirm('2026-12-12', TODAY), false)
    assert.equal(needsConfirm('2026-12-11', TODAY), true)
    assert.equal(needsConfirm(TODAY, TODAY), false)
    assert.equal(needsConfirm('', TODAY), false)
})
