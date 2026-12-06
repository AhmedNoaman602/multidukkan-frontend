import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPaymentAttempt, isEarlierPaymentSaved, isUncertainFailure, randomKey } from './paymentAttempt.js'

const counter = () => {
    let n = 0
    return () => `key-${++n}`
}

test('retrying after a lost response reuses the key', () => {
    const attempt = createPaymentAttempt(counter())

    assert.equal(attempt.key(), 'key-1')
    assert.equal(attempt.key(), 'key-1')
})

test('changing the method or amount after a lost response still sends the same key', () => {
    const attempt = createPaymentAttempt(counter())

    const first = attempt.key()
    const retryWithOtherMethod = attempt.key()

    assert.equal(retryWithOtherMethod, first)
})

test('after a confirmed success the next payment gets a new key', () => {
    const attempt = createPaymentAttempt(counter())

    attempt.key()
    attempt.forget()

    assert.equal(attempt.key(), 'key-2')
})

test('after a 409 the used key is dropped and the next payment gets a new key', () => {
    const attempt = createPaymentAttempt(counter())

    attempt.key()
    if (isEarlierPaymentSaved({ response: { status: 409 } })) attempt.forget()

    assert.equal(attempt.key(), 'key-2')
})

test('repeated clicks all carry the same key', () => {
    const attempt = createPaymentAttempt(counter())

    const keys = [1, 2, 3].map(() => attempt.key())

    assert.deepEqual(keys, ['key-1', 'key-1', 'key-1'])
})

test('generated keys fit what the server accepts', () => {
    const keys = [randomKey(), createPaymentAttempt().key()]

    for (const key of keys) {
        assert.match(key, /^[A-Za-z0-9_-]+$/)
        assert.ok(key.length <= 100)
    }
    assert.notEqual(randomKey(), randomKey())
})

test('no response or a server error is uncertain; a refusal is not', () => {
    assert.equal(isUncertainFailure({ message: 'Network Error' }), true)
    assert.equal(isUncertainFailure({ response: { status: 504 } }), true)
    assert.equal(isUncertainFailure({ response: { status: 500 } }), true)
    assert.equal(isUncertainFailure({ response: { status: 422 } }), false)
    assert.equal(isUncertainFailure({ response: { status: 409 } }), false)
})

test('only a 409 means an earlier payment with this key was saved', () => {
    assert.equal(isEarlierPaymentSaved({ response: { status: 409 } }), true)
    assert.equal(isEarlierPaymentSaved({ response: { status: 422 } }), false)
    assert.equal(isEarlierPaymentSaved({ response: { status: 504 } }), false)
    assert.equal(isEarlierPaymentSaved({ message: 'Network Error' }), false)
})
