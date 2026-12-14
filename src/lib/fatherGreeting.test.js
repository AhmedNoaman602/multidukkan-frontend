import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fatherGreeting, FATHER_USER_ID } from './fatherGreeting.js'

const father = { id: FATHER_USER_ID }
// 2026-12-12 is a Saturday.
const at = (dayOfMonth, hour) => new Date(2026, 11, dayOfMonth, hour)

test('anyone else gets no personal message', () => {
    assert.equal(fatherGreeting({ id: FATHER_USER_ID + 1 }, at(14, 9)), null)
    assert.equal(fatherGreeting({}, at(14, 9)), null)
    assert.equal(fatherGreeting(null, at(14, 9)), null)
})

test('each working day has its own message', () => {
    assert.equal(fatherGreeting(father, at(12, 10)), 'أسبوع جديد وخير جديد إن شاء الله')
    assert.equal(fatherGreeting(father, at(14, 10)), 'صباحك فل وياسمين يا حاج 🌸')
    assert.equal(fatherGreeting(father, at(15, 10)), 'منوّر المحل النهارده يا حاج 🌟')
    assert.equal(fatherGreeting(father, at(16, 10)), 'صباح الفل يا بابا ☀️ ربنا يبارك في رزقك')
    assert.equal(fatherGreeting(father, at(17, 10)), 'المحل نوّر بوجودك يا حاج ✨')
    assert.equal(fatherGreeting(father, at(18, 10)), 'جمعة مباركة يا بابا 🕌')
})

test('Sunday, his day off, keeps the normal greeting', () => {
    assert.equal(fatherGreeting(father, at(13, 10)), null)
})

test('"good morning" from 5 am until 3 pm (he arrives around 1–2 pm), "good evening" otherwise', () => {
    for (const day of [14, 16]) {
        assert.match(fatherGreeting(father, at(day, 5)), /صباح/)
        assert.match(fatherGreeting(father, at(day, 13)), /صباح/)
        assert.match(fatherGreeting(father, at(day, 14)), /صباح/)
        assert.equal(fatherGreeting(father, at(day, 15)), 'مساء الفل يا حاج 🌙')
        assert.equal(fatherGreeting(father, at(day, 22)), 'مساء الفل يا حاج 🌙')
        assert.equal(fatherGreeting(father, at(day, 2)), 'مساء الفل يا حاج 🌙')
    }
})

test('the other days say the same thing day and night', () => {
    assert.equal(fatherGreeting(father, at(15, 8)), fatherGreeting(father, at(15, 21)))
})

test('an id saved as text still matches', () => {
    assert.equal(fatherGreeting({ id: String(FATHER_USER_ID) }, at(15, 10)), 'منوّر المحل النهارده يا حاج 🌟')
})
