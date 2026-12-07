import { test } from 'node:test'
import assert from 'node:assert/strict'
import { canGiveRefund, canViewStatement } from './permissions.js'

test('only owners and managers see account statements', () => {
    assert.equal(canViewStatement({ role: 'tenant_admin' }), true)
    assert.equal(canViewStatement({ role: 'store_manager' }), true)
    assert.equal(canViewStatement({ role: 'store_staff' }), false)
    assert.equal(canViewStatement({}), false)
})

test('owners and managers can always refund', () => {
    for (const role of ['tenant_admin', 'store_manager']) {
        assert.equal(canGiveRefund({ role, staff_cash_refunds_enabled: false }), true)
        assert.equal(canGiveRefund({ role, staff_cash_refunds_enabled: true }), true)
    }
})

test('staff refund only while the owner allows it', () => {
    assert.equal(canGiveRefund({ role: 'store_staff', staff_cash_refunds_enabled: true }), true)
    assert.equal(canGiveRefund({ role: 'store_staff', staff_cash_refunds_enabled: false }), false)
})

test('a user saved before the flag existed counts as allowed, like the server default', () => {
    assert.equal(canGiveRefund({ role: 'store_staff' }), true)
})
