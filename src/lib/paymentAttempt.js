export function createPaymentAttempt(newKey = randomKey) {
    let current = null

    return {
        key() {
            current ??= newKey()
            return current
        },
        forget() {
            current = null
        },
    }
}

export function randomKey() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()

    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16))
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
}

export const isUncertainFailure = (err) => !err?.response || err.response.status >= 500

export const isEarlierPaymentSaved = (err) => err?.response?.status === 409
