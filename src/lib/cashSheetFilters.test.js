import { test } from 'node:test'
import assert from 'node:assert/strict'
import { emptyFilter, filterParams, isFiltered } from './cashSheetFilters.js'

const TODAY = '2026-12-20'
const params = (fields) => filterParams({ ...emptyFilter(), ...fields }, 1, TODAY)

test('all sends only the page', () => {
    assert.deepEqual(filterParams(emptyFilter(), 3, TODAY), { page: 3 })
})

test('today asks for today\'s date', () => {
    assert.deepEqual(params({ mode: 'today' }), { page: 1, date_exact: '2026-12-20' })
})

test('a day asks for that date, and nothing until one is picked', () => {
    assert.deepEqual(params({ mode: 'exact', date: '2026-12-18' }), { page: 1, date_exact: '2026-12-18' })
    assert.deepEqual(params({ mode: 'exact' }), { page: 1 })
})

test('a range sends whichever ends are picked', () => {
    assert.deepEqual(params({ mode: 'range', from: '2026-12-01', to: '2026-12-18' }), { page: 1, date_from: '2026-12-01', date_to: '2026-12-18' })
    assert.deepEqual(params({ mode: 'range', from: '2026-12-01' }), { page: 1, date_from: '2026-12-01' })
})

test('a month from the month picker becomes a year and a month number', () => {
    assert.deepEqual(params({ mode: 'month', month: '2026-03' }), { page: 1, year: 2026, month: 3 })
    assert.deepEqual(params({ mode: 'month' }), { page: 1 })
})

test('values left from another mode are not sent', () => {
    assert.deepEqual(params({ mode: 'today', date: '2026-12-18', from: '2026-12-01', month: '2026-03' }), { page: 1, date_exact: '2026-12-20' })
})

test('only a mode other than all counts as filtered', () => {
    assert.equal(isFiltered(emptyFilter()), false)
    assert.equal(isFiltered({ ...emptyFilter(), mode: 'today' }), true)
})
