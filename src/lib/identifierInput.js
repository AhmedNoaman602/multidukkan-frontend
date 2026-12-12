// Code and phone boxes. They show and return Western digits on every screen (the owner's choice),
// so the same code is never stored two ways and search finds it; Arabic digits typed on an
// Arabic keyboard become Western as they are typed. The box's text is changed in place, before
// React sees it, which keeps the cursor where the user is typing; React then finds the same text
// and leaves the box alone, as long as the box's value prop goes through displayIdentifier().

import { toWesternDigits } from './number.js'

function typeInto(input, makePlain) {
    const { value, selectionStart, selectionEnd } = input
    const plain = makePlain(toWesternDigits(value))
    // Dropped direction marks and two-letter keys (لا → B) shorten the text before the cursor.
    const at = (pos) => makePlain(toWesternDigits(value.slice(0, pos))).length
    input.value = plain
    input.setSelectionRange(at(selectionStart), at(selectionEnd))
    return plain
}

// Codes are always English (the owner's rule): a letter typed with the keyboard on Arabic
// becomes the English character of the same key on the Windows Arabic (101) layout.
// Keys that type two letters (لا on B) are matched before single letters.
const ARABIC_KEYS = {
    'لآ': 'B', 'لأ': 'G', 'لإ': 'T', 'لا': 'B',
    'ض': 'Q', 'ص': 'W', 'ث': 'E', 'ق': 'R', 'ف': 'T', 'غ': 'Y', 'ع': 'U', 'ه': 'I', 'خ': 'O', 'ح': 'P', 'ج': '[', 'د': ']',
    'ش': 'A', 'س': 'S', 'ي': 'D', 'ب': 'F', 'ل': 'G', 'ا': 'H', 'ت': 'J', 'ن': 'K', 'م': 'L', 'ك': ';', 'ط': "'",
    'ئ': 'Z', 'ء': 'X', 'ؤ': 'C', 'ر': 'V', 'ى': 'N', 'ة': 'M', 'و': ',', 'ز': '.', 'ظ': '/', 'ذ': '`',
    // With Shift held.
    'َ': 'Q', 'ً': 'W', 'ُ': 'E', 'ٌ': 'R', 'إ': 'Y', '‘': 'U', '÷': 'I', '×': 'O', '؛': 'P',
    'ِ': 'A', 'ٍ': 'S', 'أ': 'H', 'ـ': 'J', '،': 'K', 'ْ': 'X', 'آ': 'N', '’': 'M', '؟': '?',
}
const ARABIC_KEY = new RegExp(
    Object.keys(ARABIC_KEYS).sort((a, b) => b.length - a.length).join('|'),
    'g',
)
const toEnglishKeys = (text) => text.replace(ARABIC_KEY, (ch) => ARABIC_KEYS[ch])

// SKUs and customer and supplier codes, which are also kept in capitals.
export const codeInput = (input) => typeInto(input, (text) => toEnglishKeys(text).toUpperCase())

export const phoneInput = (input) => typeInto(input, (text) => text)

// The box's value prop: the stored value as it is.
export const displayIdentifier = (value) => String(value ?? '')

// Inside a box, only CSS can keep the groups of a code like AB-12-34 in order on an Arabic
// screen. The same rule would also turn an Arabic word backwards, so a code holding Arabic
// letters is left to the browser. Phones have no letters and always use the rule.
const ARABIC_LETTER = /[ء-ي]/
export const codeBoxClass = (value) => (ARABIC_LETTER.test(value ?? '') ? '' : '[unicode-bidi:bidi-override]')
