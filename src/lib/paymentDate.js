// The day a payment belongs to. Every payment form starts at today; owners and managers may pick
// a past day (the server checks the same rules in app/Rules/PaymentDate.php).

import { formatDate } from './formatCore.js'

const LONG_DATE = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }

export const formatPaymentDay = (date, lang) => formatDate(`${date}T00:00:00`, lang, LONG_DATE)

export const todayDate = (now = new Date()) => now.toLocaleDateString('en-CA')

export const paidOnFor = (date, today = todayDate()) => (date && date < today ? date : null)

const dayNumber = (date) => {
    const [year, month, day] = date.split('-').map(Number)
    return Date.UTC(year, month - 1, day) / 86400000
}

export const daysBack = (date, today = todayDate()) => dayNumber(today) - dayNumber(date)

export const needsConfirm = (date, today = todayDate()) => Boolean(date) && daysBack(date, today) > 7
