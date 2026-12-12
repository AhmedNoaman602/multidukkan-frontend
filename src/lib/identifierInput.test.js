import { test } from 'node:test'
import assert from 'node:assert/strict'
import { codeBoxClass, codeInput, displayIdentifier, phoneInput } from './identifierInput.js'
import { formatCode } from './formatCore.js'

// A stand-in for an <input>: just the parts the helpers use.
const fakeInput = (value, cursor = value.length) => ({
    value,
    selectionStart: cursor,
    selectionEnd: cursor,
    setSelectionRange(start, end) { this.selectionStart = start; this.selectionEnd = end },
})

test('small letters become capitals and the new value is returned', () => {
    const input = fakeInput('tn-1000a')
    assert.equal(codeInput(input), 'TN-1000A')
    assert.equal(input.value, 'TN-1000A')
})

test('the cursor stays where the user is typing, not at the end', () => {
    const input = fakeInput('tn-1000', 2) // cursor right after "tn"
    codeInput(input)
    assert.deepEqual([input.selectionStart, input.selectionEnd], [2, 2])
})

test('a selected range stays selected', () => {
    const input = { ...fakeInput('ab-cd'), selectionStart: 0, selectionEnd: 2 }
    codeInput(input)
    assert.deepEqual([input.selectionStart, input.selectionEnd], [0, 2])
})

test('Arabic digits typed on an Arabic keyboard become Western digits in the box and when saved', () => {
    const input = fakeInput('ab-١٢')
    assert.equal(codeInput(input), 'AB-12')
    assert.equal(input.value, 'AB-12')
})

test('Western digits stay Western', () => {
    const input = fakeInput('ab-12')
    assert.equal(codeInput(input), 'AB-12')
    assert.equal(input.value, 'AB-12')
})

// Types one key at a time, the way the box sees it: each key is converted before the next one.
const typeKeys = (keys) => {
    const input = fakeInput('')
    for (const key of keys) {
        input.value += key
        input.setSelectionRange(input.value.length, input.value.length)
        codeInput(input)
    }
    return input.value
}

test('letters typed with the keyboard on Arabic become the English letter of the same key', () => {
    assert.equal(typeKeys(['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح']), 'QWERTYUIOP')
    assert.equal(typeKeys(['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م']), 'ASDFGHJKL')
    assert.equal(typeKeys(['ئ', 'ء', 'ؤ', 'ر', 'لا', 'ى', 'ة']), 'ZXCVBNM')
})

test('the B key, which types two Arabic letters, becomes one B; G then H stay GH', () => {
    assert.equal(typeKeys(['لا']), 'B')
    assert.equal(typeKeys(['ل', 'ا']), 'GH')
})

test('Shift on an Arabic keyboard still gives the key letter', () => {
    assert.equal(typeKeys(['أ', 'إ', 'آ', 'لأ']), 'HYNG')
})

test('a real code typed on an Arabic keyboard, digits and dash included', () => {
    assert.equal(typeKeys(['ف', 'ى', '-', '١', '٠', '٠', '٠']), 'TN-1000')
})

test('a pasted Arabic word is converted letter by letter', () => {
    assert.equal(codeInput(fakeInput('مسمار-ab١٢')), 'LSLHV-AB12')
})

test('the cursor stays in place after a two-letter key in the middle', () => {
    const input = fakeInput('abلاcd', 4) // cursor right after "لا"
    assert.equal(codeInput(input), 'ABBCD')
    assert.deepEqual([input.selectionStart, input.selectionEnd], [3, 3])
})

test('phones are not touched by the keyboard mapping', () => {
    assert.equal(phoneInput(fakeInput('مسمار')), 'مسمار')
})

test('a code copied from an Arabic screen pastes without its invisible marks, cursor at the end', () => {
    const pasted = formatCode('TN-1000', 'ar')
    const input = fakeInput(pasted)
    assert.equal(codeInput(input), 'TN-1000')
    assert.equal(input.value, 'TN-1000')
    assert.equal(input.selectionStart, input.value.length)
})

test('phones keep their letters and spacing, only Arabic digits change', () => {
    const input = fakeInput('+٢٠ 10 ١٢٣٤')
    assert.equal(phoneInput(input), '+20 10 1234')
    assert.equal(input.value, '+20 10 1234')
})

test('an empty box stays empty', () => {
    assert.equal(codeInput(fakeInput('')), '')
    assert.equal(displayIdentifier(null), '')
})

test('the box value matches what typing produced, so React leaves the box alone', () => {
    const input = fakeInput('ab-١٢')
    const saved = codeInput(input)
    assert.equal(displayIdentifier(saved), input.value)
})

test('only codes without Arabic letters get the left-to-right box rule', () => {
    assert.equal(codeBoxClass('AB-12-34'), '[unicode-bidi:bidi-override]')
    assert.equal(codeBoxClass(''), '[unicode-bidi:bidi-override]')
    assert.equal(codeBoxClass('مسمار-12'), '')
})
