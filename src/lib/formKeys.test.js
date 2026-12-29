import { test } from 'node:test'
import assert from 'node:assert/strict'
import { needsTab, nextFieldOnShiftEnter } from './formKeys.js'

test('only dates and long texts keep the Tab key to themselves', () => {
    for (const type of ['date', 'month']) assert.equal(needsTab({ tagName: 'INPUT', type }), true, type)
    assert.equal(needsTab({ tagName: 'TEXTAREA', type: 'textarea' }), true)

    assert.equal(needsTab({ tagName: 'INPUT', type: 'text', value: '500' }), false)
    assert.equal(needsTab({ tagName: 'SELECT', type: 'select-one' }), false)
    assert.equal(needsTab({ tagName: 'BODY' }), false)
})

const field = (tagName = 'INPUT', extra = {}) => {
    const f = { tagName, type: 'text', disabled: false, offsetParent: {}, focused: false, ...extra }
    f.focus = () => { f.focused = true }
    return f
}

const keydown = (target, fields, { key = 'Enter', shiftKey = true } = {}) => {
    const e = {
        key, shiftKey, target, prevented: false,
        currentTarget: { querySelectorAll: () => fields },
    }
    e.preventDefault = () => { e.prevented = true }
    nextFieldOnShiftEnter(e)
    return e
}

test('Shift+Enter moves to the next box and does not submit', () => {
    const [code, name] = [field(), field()]
    const e = keydown(code, [code, name])
    assert.equal(e.prevented, true)
    assert.equal(name.focused, true)
})

test('Shift+Enter on the last box does not submit and moves nowhere', () => {
    const [code, name] = [field(), field()]
    const e = keydown(name, [code, name])
    assert.equal(e.prevented, true)
    assert.equal(code.focused, false)
})

test('disabled and hidden boxes are skipped', () => {
    const [code, off, hidden, name] = [field(), field('INPUT', { disabled: true }), field('INPUT', { offsetParent: null }), field()]
    keydown(code, [code, off, hidden, name])
    assert.equal(name.focused, true)
    assert.equal(off.focused || hidden.focused, false)
})

test('plain Enter is left alone, so it still saves', () => {
    const [code, name] = [field(), field()]
    const e = keydown(code, [code, name], { shiftKey: false })
    assert.equal(e.prevented, false)
    assert.equal(name.focused, false)
})

test('Shift+Enter in a textarea still makes a new line', () => {
    const notes = field('TEXTAREA')
    const e = keydown(notes, [notes, field()])
    assert.equal(e.prevented, false)
})
