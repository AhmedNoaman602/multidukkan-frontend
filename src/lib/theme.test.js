import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyTheme, readTheme, saveTheme } from './theme.js'

const memoryStorage = (initial = {}) => {
    const data = { ...initial }
    return { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v }, data }
}

const fakeRoot = (classes = []) => {
    const set = new Set(classes)
    return { classList: { add: (c) => set.add(c), remove: (c) => set.delete(c) }, classes: set }
}

test('no saved theme, or an unknown one, means dark', () => {
    assert.equal(readTheme(memoryStorage()), 'dark')
    assert.equal(readTheme(memoryStorage({ theme: 'purple' })), 'dark')
    assert.equal(readTheme(undefined), 'dark')
})

test('a saved theme is read back', () => {
    assert.equal(readTheme(memoryStorage({ theme: 'grey' })), 'grey')
})

test('grey adds its class, dark removes it', () => {
    const root = fakeRoot()
    applyTheme('grey', root)
    assert.deepEqual([...root.classes], ['theme-grey'])
    applyTheme('dark', root)
    assert.deepEqual([...root.classes], [])
})

test('switching grey → off-white leaves only the off-white class', () => {
    const root = fakeRoot()
    applyTheme('grey', root)
    applyTheme('light', root)
    assert.deepEqual([...root.classes], ['theme-light'])
    assert.equal(readTheme(memoryStorage({ theme: 'light' })), 'light')
})

test('other classes on <html> are left alone', () => {
    const root = fakeRoot(['some-other'])
    applyTheme('grey', root)
    assert.ok(root.classes.has('some-other'))
})

test('saving stores the choice and applies it; an unknown theme changes nothing', () => {
    const storage = memoryStorage()
    const root = fakeRoot()
    saveTheme('grey', storage, root)
    assert.equal(storage.data.theme, 'grey')
    assert.ok(root.classes.has('theme-grey'))

    saveTheme('purple', storage, root)
    assert.equal(storage.data.theme, 'grey')
    assert.ok(root.classes.has('theme-grey'))
})
