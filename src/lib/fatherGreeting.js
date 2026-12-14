export const FATHER_USER_ID = 2

const EVENING = 'مساء الفل يا حاج 🌙'

// getDay(): 0 = Sunday … 6 = Saturday. Sunday is his day off: normal greeting.
const BY_WEEKDAY = {
    6: 'أسبوع جديد وخير جديد إن شاء الله',
    1: { morning: 'صباحك فل وياسمين يا حاج 🌸' },
    2: 'منوّر المحل النهارده يا حاج 🌟',
    3: { morning: 'صباح الفل يا بابا ☀️ ربنا يبارك في رزقك' },
    4: 'المحل نوّر بوجودك يا حاج ✨',
    5: 'جمعة مباركة يا بابا 🕌',
}

export function fatherGreeting(user, now = new Date()) {
    if (Number(user?.id) !== FATHER_USER_ID) return null
    const message = BY_WEEKDAY[now.getDay()]
    if (!message || typeof message === 'string') return message ?? null
    const hour = now.getHours()
    return hour >= 5 && hour < 15 ? message.morning : EVENING
}
