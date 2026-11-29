import { test } from 'node:test'
import assert from 'node:assert/strict'
import { amountInWordsAr, amountInWordsEn } from './amountInWords.js'

test('english: whole pounds', () => {
    assert.equal(amountInWordsEn(0), 'Only zero Egyptian pounds.')
    assert.equal(amountInWordsEn(1), 'Only one Egyptian pound.')
    assert.equal(amountInWordsEn(21), 'Only twenty-one Egyptian pounds.')
    assert.equal(amountInWordsEn(1450), 'Only one thousand four hundred fifty Egyptian pounds.')
    assert.equal(amountInWordsEn('100000.00'), 'Only one hundred thousand Egyptian pounds.')
    assert.equal(amountInWordsEn(1000001), 'Only one million one Egyptian pounds.')
})

test('english: piasters', () => {
    assert.equal(amountInWordsEn(1450.5), 'Only one thousand four hundred fifty Egyptian pounds and fifty piasters.')
    assert.equal(amountInWordsEn('12.01'), 'Only twelve Egyptian pounds and one piaster.')
    assert.equal(amountInWordsEn(0.25), 'Only twenty-five piasters.')
})

test('arabic: small amounts and their noun forms', () => {
    assert.equal(amountInWordsAr(0), 'فقط صفر جنيه مصري لا غير')
    assert.equal(amountInWordsAr(1), 'فقط جنيه مصري واحد لا غير')
    assert.equal(amountInWordsAr(2), 'فقط جنيهان مصريان لا غير')
    assert.equal(amountInWordsAr(5), 'فقط خمسة جنيهات مصرية لا غير')
    assert.equal(amountInWordsAr(11), 'فقط أحد عشر جنيهًا مصريًا لا غير')
    assert.equal(amountInWordsAr(12), 'فقط اثنا عشر جنيهًا مصريًا لا غير')
    assert.equal(amountInWordsAr(21), 'فقط واحد وعشرون جنيهًا مصريًا لا غير')
})

test('arabic: hundreds and thousands', () => {
    assert.equal(amountInWordsAr(100), 'فقط مائة جنيه مصري لا غير')
    assert.equal(amountInWordsAr(250), 'فقط مائتان وخمسون جنيهًا مصريًا لا غير')
    assert.equal(amountInWordsAr(1450), 'فقط ألف وأربعمائة وخمسون جنيهًا مصريًا لا غير')
    assert.equal(amountInWordsAr(2000), 'فقط ألفان جنيه مصري لا غير')
    assert.equal(amountInWordsAr(3000), 'فقط ثلاثة آلاف جنيه مصري لا غير')
    assert.equal(amountInWordsAr(15000), 'فقط خمسة عشر ألف جنيه مصري لا غير')
    assert.equal(amountInWordsAr(15300), 'فقط خمسة عشر ألفًا وثلاثمائة جنيه مصري لا غير')
    assert.equal(amountInWordsAr(1000000), 'فقط مليون جنيه مصري لا غير')
})

test('arabic: piasters', () => {
    assert.equal(amountInWordsAr(1450.5), 'فقط ألف وأربعمائة وخمسون جنيهًا مصريًا وخمسون قرشًا لا غير')
    assert.equal(amountInWordsAr(0.25), 'فقط خمسة وعشرون قرشًا لا غير')
    assert.equal(amountInWordsAr(3.05), 'فقط ثلاثة جنيهات مصرية وخمسة قروش لا غير')
})
