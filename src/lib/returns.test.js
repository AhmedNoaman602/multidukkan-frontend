import { test } from 'node:test'
import assert from 'node:assert/strict'
import { canConfirmReturn, quantityError, returnItems, returnableLines, settlementChoices, visibleItems } from './returns.js'

const order = {
    items: [
        { id: 1, product_name: 'Hammer', unit_label: 'piece', quantity: 3, returned_quantity: 1 },
        { id: 2, product_name: 'Nails', unit_label: 'box', quantity: 2, returned_quantity: 2 },
        { id: 3, product_name: 'Saw', unit_label: 'piece', quantity: 1 },
    ],
}

const preview = (overrides = {}) => ({
    leftover: '20.00',
    settlement_required: true,
    settlements: ['cash', 'credit'],
    cash_allowed: true,
    ...overrides,
})

test('each line can return what was sold minus what already came back', () => {
    const lines = returnableLines(order)

    assert.deepEqual(lines.map(l => [l.id, l.returned, l.remaining]), [[1, 1, 2], [2, 2, 0], [3, 0, 1]])
})

test('an invoice without lines has nothing to return', () => {
    assert.deepEqual(returnableLines(undefined), [])
})

test('quantities must be whole numbers and no more than what is left', () => {
    const [hammer] = returnableLines(order)

    assert.equal(quantityError(hammer, ''), null)
    assert.equal(quantityError(hammer, '0'), null)
    assert.equal(quantityError(hammer, '2'), null)
    assert.equal(quantityError(hammer, '3'), 'too_many')
    assert.equal(quantityError(hammer, '1.5'), 'not_whole')
    assert.equal(quantityError(hammer, '-1'), 'not_whole')
})

test('only valid quantities above zero are sent', () => {
    const lines = returnableLines(order)

    assert.deepEqual(returnItems(lines, { 1: '2', 2: '1', 3: '' }), [{ order_item_id: 1, quantity: 2 }])
    assert.deepEqual(returnItems(lines, { 1: '5' }), [])
})

test('nothing left over needs no choice', () => {
    const choices = settlementChoices(preview({ leftover: '0.00', settlement_required: false }))

    assert.deepEqual(choices, { options: [], preselected: null, blockedReason: null })
})

test('a leftover offers cash or credit and the cashier must pick', () => {
    const choices = settlementChoices(preview())

    assert.deepEqual(choices.options, [{ value: 'cash', disabledReason: null }, { value: 'credit', disabledReason: null }])
    assert.equal(choices.preselected, null)
})

test('staff with the switch off get credit only, cash shown disabled with its reason', () => {
    const choices = settlementChoices(preview({ cash_allowed: false }))

    assert.deepEqual(choices.options[0], { value: 'cash', disabledReason: 'staff_cash_off' })
    assert.equal(choices.preselected, 'credit')
    assert.equal(choices.blockedReason, null)
})

test('a walk-in return is cash, preselected', () => {
    const choices = settlementChoices(preview({ settlement_required: false, settlements: ['cash'] }))

    assert.deepEqual(choices.options, [{ value: 'cash', disabledReason: null }])
    assert.equal(choices.preselected, 'cash')
})

test('a walk-in return that pays cash is blocked for staff with the switch off', () => {
    const choices = settlementChoices(preview({ settlement_required: false, settlements: ['cash'], cash_allowed: false }))

    assert.equal(choices.blockedReason, 'staff_cash_off')
})

test('confirm needs items, no block, and an allowed choice when there is one', () => {
    const items = [{ order_item_id: 1, quantity: 1 }]

    assert.equal(canConfirmReturn([], settlementChoices(null), null), false)
    assert.equal(canConfirmReturn(items, settlementChoices(preview({ leftover: '0.00' })), null), true)
    assert.equal(canConfirmReturn(items, settlementChoices(preview()), null), false)
    assert.equal(canConfirmReturn(items, settlementChoices(preview()), 'credit'), true)
    assert.equal(canConfirmReturn(items, settlementChoices(preview({ cash_allowed: false })), 'cash'), false)
    assert.equal(canConfirmReturn(items, settlementChoices(preview({ settlements: ['cash'], cash_allowed: false })), 'cash'), false)
})

test('a row with up to 2 items shows them all', () => {
    assert.deepEqual(visibleItems([1, 2], false), { shown: [1, 2], hidden: 0 })
})

test('a row with more than 2 items shows the first 2 until expanded', () => {
    assert.deepEqual(visibleItems([1, 2, 3], false), { shown: [1, 2], hidden: 1 })
    assert.deepEqual(visibleItems([1, 2, 3, 4], false), { shown: [1, 2], hidden: 2 })
    assert.deepEqual(visibleItems([1, 2, 3, 4], true), { shown: [1, 2, 3, 4], hidden: 0 })
})
