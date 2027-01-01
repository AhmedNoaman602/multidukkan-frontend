import { test } from 'node:test'
import assert from 'node:assert/strict'
import { enterAction, keepEnterFromSaving } from './modalKeys.js'

const input = (type = 'text') => ({ tagName: 'INPUT', type })
const select = { tagName: 'SELECT', matches: () => false }
const textarea = { tagName: 'TEXTAREA' }
const button = { tagName: 'BUTTON', type: 'button' }
const page = { tagName: 'BODY' }

const press = (target, { inside = true, clickOnly = false, ...keys } = {}) =>
    enterAction({ key: 'Enter', target, ...keys }, { inside, clickOnly })

test('Enter saves from a dropdown, a checkbox and an empty spot', () => {
    assert.equal(press(select), 'save')
    assert.equal(press(input('checkbox')), 'save')
    assert.equal(press(page, { inside: false }), 'save')
})

test('the button that opened the modal is not pressed again', () => {
    assert.equal(press(button, { inside: false }), 'save')
    assert.equal(press(button, { inside: false, clickOnly: true }), 'ask')
})

test('text boxes, notes and buttons in the modal keep their own Enter', () => {
    for (const type of ['text', 'number', 'date']) assert.equal(press(input(type)), 'leave', type)
    assert.equal(press(textarea), 'leave')
    assert.equal(press(button), 'leave')
})

test('Enter that picks from an open dropdown does not save', () => {
    assert.equal(press({ tagName: 'SELECT', matches: () => true }), 'leave')
})

test('a browser that does not know :open still saves from a dropdown', () => {
    assert.equal(press({ tagName: 'SELECT', matches: () => { throw new SyntaxError() } }), 'save')
})

test('a key still held down does nothing, not even on the confirm button', () => {
    for (const target of [button, select, input()]) assert.equal(press(target, { repeat: true }), 'stop')
    assert.equal(press(page, { repeat: true, clickOnly: true }), 'stop')
    assert.equal(press(textarea, { repeat: true }), 'leave')
})

test('a delete or cancel window asks for a click, also from a selected choice', () => {
    for (const target of [page, input('radio'), input(), select]) assert.equal(press(target, { clickOnly: true }), 'ask')
    assert.equal(press(button, { clickOnly: true }), 'leave')
})

test('Enter already used by a search list, other keys and boxes outside the modal are left alone', () => {
    assert.equal(press(input(), { defaultPrevented: true }), 'leave')
    assert.equal(enterAction({ key: 'a', target: page }, { inside: true, clickOnly: false }), 'leave')
    assert.equal(press(input(), { inside: false }), 'leave')
    assert.equal(press(select, { ctrlKey: true }), 'leave')
    assert.equal(press(select, { shiftKey: true }), 'leave')
})

test('text typed in a search box does not save the form around it, an empty box does', () => {
    const typed = (value) => {
        const e = { key: 'Enter', target: { value }, prevented: false }
        e.preventDefault = () => { e.prevented = true }
        keepEnterFromSaving(e)
        return e.prevented
    }
    assert.equal(typed('unknown'), true)
    assert.equal(typed('  '), false)
})
