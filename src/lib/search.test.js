import { test } from 'node:test'
import assert from 'node:assert/strict'
import { matchesSearch, normalizeSearchParams, searchRank, sortBySearchMatch } from './search.js'
import { formatIdentifier } from './formatCore.js'

test('search and q params are sent with Western digits', () => {
    assert.deepEqual(normalizeSearchParams({ page: 2, search: 'INV-٢٠٢٦' }), { page: 2, search: 'INV-2026' })
    assert.deepEqual(normalizeSearchParams({ q: '٠١٠' }), { q: '010' })
})

test('other params and requests without params are left alone', () => {
    assert.deepEqual(normalizeSearchParams({ page: 2, store_id: 5 }), { page: 2, store_id: 5 })
    assert.equal(normalizeSearchParams(undefined), undefined)
})

test('the caller\'s params object is not changed', () => {
    const params = { search: '٢٠٢٦' }
    normalizeSearchParams(params)
    assert.equal(params.search, '٢٠٢٦')
})

test('matchesSearch finds Western data with Arabic or Persian digits typed', () => {
    assert.ok(matchesSearch('2026-001', '٢٠٢٦'))
    assert.ok(matchesSearch('01012345678', '۰۱۰'))
    assert.ok(matchesSearch('TN-1000', 'tn-١'))
})

test('matchesSearch finds an invoice number copied from the screen', () => {
    assert.ok(matchesSearch('2026-001', formatIdentifier('2026-001', 'ar')))
})

test('matchesSearch also finds data that was saved with Arabic digits', () => {
    assert.ok(matchesSearch('AB-١٢', 'ab-12'))
})

test('matchesSearch ignores letter case and handles missing values', () => {
    assert.ok(matchesSearch('Test Nails', 'nails'))
    assert.equal(matchesSearch(null, 'a'), false)
    assert.equal(matchesSearch('2026-001', '2027'), false)
})

test('a name that starts with the text ranks first, then a word in it, then inside a word', () => {
    assert.equal(searchRank('مسمار', 'مس'), 0)
    assert.equal(searchRank('خرطوم مسطح', 'مس'), 1)
    assert.equal(searchRank('بلاط ممسوح', 'مس'), 2)
    assert.equal(searchRank('خرطوم', 'مس'), 3)
    assert.equal(searchRank(null, 'مس'), 3)
})

test('ranking ignores case and digit form', () => {
    assert.equal(searchRank('Pipe 20mm', 'pi'), 0)
    assert.equal(searchRank('Pipe 20mm', '٢٠'), 1)
})

test('the best matches come first and ties keep the list order', () => {
    const products = ['بلاط مسدس', 'خرطوم مسطح', 'جبس ممسوح', 'مسمار', 'مسامير صغيرة'].map(name => ({ name }))
    assert.deepEqual(
        sortBySearchMatch(products, 'مس').map(p => p.name),
        ['مسمار', 'مسامير صغيرة', 'بلاط مسدس', 'خرطوم مسطح', 'جبس ممسوح'],
    )
})

test('sorting does not change the caller\'s list', () => {
    const products = [{ name: 'خرطوم مسطح' }, { name: 'مسمار' }]
    sortBySearchMatch(products, 'مس')
    assert.equal(products[0].name, 'خرطوم مسطح')
})
