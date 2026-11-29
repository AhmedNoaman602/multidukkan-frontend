// The invoice total written out in words, as Egyptian invoices print it under the total:
// "Only one thousand four hundred fifty Egyptian pounds." / "فقط ألف وأربعمائة وخمسون جنيهًا مصريًا لا غير".
// Money is counted in whole piasters first, so 0.1 + 0.2 never shows up as a stray piaster.

const toPiasters = (amount) => Math.round(Number(amount || 0) * 100)

// ── English ──────────────────────────────────────────────────────────────────

const EN_ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
const EN_SCALES = [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']]

function enBelowThousand(n) {
    const parts = []
    const hundreds = Math.floor(n / 100)
    const rest = n % 100

    if (hundreds) parts.push(`${EN_ONES[hundreds]} hundred`)
    if (rest > 0 && rest < 20) parts.push(EN_ONES[rest])
    if (rest >= 20) parts.push(EN_TENS[Math.floor(rest / 10)] + (rest % 10 ? `-${EN_ONES[rest % 10]}` : ''))

    return parts.join(' ')
}

function enWords(n) {
    if (n === 0) return 'zero'

    const parts = []
    let rest = n
    for (const [size, name] of EN_SCALES) {
        const count = Math.floor(rest / size)
        if (count) parts.push(`${enBelowThousand(count)} ${name}`)
        rest %= size
    }
    if (rest) parts.push(enBelowThousand(rest))

    return parts.join(' ')
}

export function amountInWordsEn(amount) {
    const total = toPiasters(amount)
    const pounds = Math.floor(total / 100)
    const piasters = total % 100
    const parts = []

    if (pounds > 0 || piasters === 0) parts.push(`${enWords(pounds)} Egyptian pound${pounds === 1 ? '' : 's'}`)
    if (piasters > 0) parts.push(`${enWords(piasters)} piaster${piasters === 1 ? '' : 's'}`)

    return `Only ${parts.join(' and ')}.`
}

// ── Arabic ───────────────────────────────────────────────────────────────────

const AR_ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة']
const AR_TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون']
const AR_HUNDREDS = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة']

// Each counted word in its forms: alone (1), pair (2), 3–10, 11–99 (accusative), and the plain form.
const AR_SCALES = [
    [1e9, { one: 'مليار', two: 'ملياران', few: 'مليارات', many: 'مليارًا', base: 'مليار' }],
    [1e6, { one: 'مليون', two: 'مليونان', few: 'ملايين', many: 'مليونًا', base: 'مليون' }],
    [1e3, { one: 'ألف', two: 'ألفان', few: 'آلاف', many: 'ألفًا', base: 'ألف' }],
]
const POUNDS = { one: 'جنيه مصري واحد', two: 'جنيهان مصريان', few: 'جنيهات مصرية', many: 'جنيهًا مصريًا', base: 'جنيه مصري' }
const PIASTERS = { one: 'قرش واحد', two: 'قرشان', few: 'قروش', many: 'قرشًا', base: 'قرش' }

function arBelowHundred(n) {
    if (n < 10) return AR_ONES[n]
    if (n === 10) return 'عشرة'
    if (n === 11) return 'أحد عشر'
    if (n === 12) return 'اثنا عشر'
    if (n < 20) return `${AR_ONES[n - 10]} عشر`

    const ones = n % 10
    const tens = AR_TENS[Math.floor(n / 10)]

    return ones ? `${AR_ONES[ones]} و${tens}` : tens
}

function arBelowThousand(n) {
    const parts = []
    const hundreds = Math.floor(n / 100)
    const rest = n % 100

    if (hundreds) parts.push(AR_HUNDREDS[hundreds])
    if (rest) parts.push(arBelowHundred(rest))

    return parts.join(' و')
}

// Which form of the counted word follows a number, by Arabic number grammar.
// `isLast` is true when nothing follows in the same number: "خمسة عشر ألف جنيه" but "خمسة عشر ألفًا وثلاثمائة".
function counted(n, forms, isLast = true) {
    if (n === 1) return forms.one
    if (n === 2) return forms.two

    const lastTwo = n % 100
    const words = arBelowThousand(n)
    if (n <= 10 || (lastTwo >= 3 && lastTwo <= 10)) return `${words} ${forms.few}`
    if (lastTwo >= 11) return `${words} ${isLast ? forms.base : forms.many}`

    return `${words} ${forms.base}`
}

function arWords(n) {
    const parts = []
    let rest = n

    for (const [size, forms] of AR_SCALES) {
        const count = Math.floor(rest / size)
        rest %= size
        if (count) parts.push(counted(count, forms, rest === 0))
    }
    if (rest) parts.push(arBelowThousand(rest))

    return parts.join(' و')
}

function arCounted(n, forms) {
    if (n === 0) return `صفر ${forms.base}`
    if (n === 1) return forms.one
    if (n === 2) return forms.two

    const lastTwo = n % 100
    const words = arWords(n)
    if (n <= 10 || (lastTwo >= 3 && lastTwo <= 10)) return `${words} ${forms.few}`
    if (lastTwo >= 11) return `${words} ${forms.many}`

    return `${words} ${forms.base}`
}

export function amountInWordsAr(amount) {
    const total = toPiasters(amount)
    const pounds = Math.floor(total / 100)
    const piasters = total % 100
    const parts = []

    if (pounds > 0 || piasters === 0) parts.push(arCounted(pounds, POUNDS))
    if (piasters > 0) parts.push(arCounted(piasters, PIASTERS))

    return `فقط ${parts.join(' و')} لا غير`
}
