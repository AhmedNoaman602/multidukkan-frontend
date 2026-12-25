import { test } from 'node:test'
import assert from 'node:assert/strict'
import { searchPage } from './tableSearch.js'
import { formatIdentifier } from './formatCore.js'

const orders = [
    { id: 1, invoice_number: '2026-021', total: '50.00' },
    { id: 2, invoice_number: '2026-022', total: 500 },
    { id: 3, invoice_number: '2025-007', total: '1350.00' },
    { id: 4, invoice_number: null, total: 12.5 },
]

const find = text => searchPage(orders, { text, page: 1, amountOf: order => order.total }).rows.map(order => order.id)

test('an invoice number matches on any part', () => {
    assert.deepEqual(find('021'), [1])
    assert.deepEqual(find('2026'), [1, 2])
    assert.deepEqual(find('٢٠٢٦-٠٢٢'), [2])
    assert.deepEqual(find(formatIdentifier('2026-021', 'ar')), [1])
})

test('an amount matches only as a whole', () => {
    assert.deepEqual(find('50'), [1])
    assert.deepEqual(find('50.00'), [1])
    assert.deepEqual(find('135'), [])
})

test('an amount is found however it is written', () => {
    assert.deepEqual(find('1,350.00'), [3])
    assert.deepEqual(find('١٬٣٥٠٫٠٠'), [3])
    assert.deepEqual(find('١٢٫٥'), [4])
})

test('an empty box shows everything, and a text nothing matches shows nothing', () => {
    assert.deepEqual(find(''), [1, 2, 3, 4])
    assert.deepEqual(find('   '), [1, 2, 3, 4])
    assert.deepEqual(find('zzz'), [])
})

test('ten rows per page, in the order of the list', () => {
    const rows = Array.from({ length: 23 }, (_, i) => ({ id: i + 1, invoice_number: 'A', total: i % 2 }))
    const open = (page, text = '') => {
        const result = searchPage(rows, { text, page, amountOf: row => row.total })
        return { ids: result.rows.map(row => row.id), page: result.page, lastPage: result.lastPage }
    }

    assert.deepEqual(open(1), { ids: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], page: 1, lastPage: 3 })
    assert.deepEqual(open(3), { ids: [21, 22, 23], page: 3, lastPage: 3 })
    assert.deepEqual(open(2, '1'), { ids: [22], page: 2, lastPage: 2 })
    assert.equal(rows.length, 23)
})

test('a page that no longer exists becomes the last one', () => {
    const rows = Array.from({ length: 10 }, (_, i) => ({ id: i, invoice_number: 'A', total: 1 }))
    const result = searchPage(rows, { text: '', page: 2, amountOf: row => row.total })

    assert.equal(result.page, 1)
    assert.equal(result.rows.length, 10)
    assert.deepEqual(searchPage([], { text: '', page: 1, amountOf: row => row.total }), { rows: [], page: 1, lastPage: 1 })
})
