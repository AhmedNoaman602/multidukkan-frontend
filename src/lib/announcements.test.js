import { test } from 'node:test'
import assert from 'node:assert/strict'
import { markSeen, nextAnnouncement, readSeen } from './announcements.js'

const memoryStorage = (initial = {}) => {
    const data = { ...initial }
    return { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v }, data }
}

const list = [
    { id: 'new', roles: ['tenant_admin'] },
    { id: 'old', roles: ['tenant_admin', 'store_staff'] },
]

test('the newest unseen announcement for the role comes first', () => {
    assert.equal(nextAnnouncement('tenant_admin', memoryStorage(), list).id, 'new')
})

test('roles that are not listed never see it', () => {
    assert.equal(nextAnnouncement('store_staff', memoryStorage(), list).id, 'old')
    assert.equal(nextAnnouncement('store_manager', memoryStorage(), list), null)
})

test('once seen it is not shown again, and the next one takes its place', () => {
    const storage = memoryStorage()
    markSeen('new', storage)
    assert.equal(nextAnnouncement('tenant_admin', storage, list).id, 'old')
    markSeen('old', storage)
    assert.equal(nextAnnouncement('tenant_admin', storage, list), null)
})

test('an announcement shows up to and including its until date, then never', () => {
    const dated = [{ id: 'dated', roles: ['tenant_admin'], until: '2027-03-01' }]
    assert.equal(nextAnnouncement('tenant_admin', memoryStorage(), dated, '2027-02-28').id, 'dated')
    assert.equal(nextAnnouncement('tenant_admin', memoryStorage(), dated, '2027-03-01').id, 'dated')
    assert.equal(nextAnnouncement('tenant_admin', memoryStorage(), dated, '2027-03-02'), null)
})

test('an expired announcement lets the next one through', () => {
    const mixed = [
        { id: 'expired', roles: ['tenant_admin'], until: '2026-01-01' },
        { id: 'open', roles: ['tenant_admin'] },
    ]
    assert.equal(nextAnnouncement('tenant_admin', memoryStorage(), mixed, '2026-12-12').id, 'open')
})

test('marking twice keeps one entry', () => {
    const storage = memoryStorage()
    markSeen('new', storage)
    markSeen('new', storage)
    assert.deepEqual(readSeen(storage), ['new'])
})

test('broken or missing storage counts as nothing seen', () => {
    assert.deepEqual(readSeen(memoryStorage({ seen_announcements: '{oops' })), [])
    assert.deepEqual(readSeen(memoryStorage({ seen_announcements: '"text"' })), [])
    assert.deepEqual(readSeen(memoryStorage()), [])
})
