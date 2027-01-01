const SELF_SUBMITTING = ['text', 'number', 'date', 'month', 'email', 'password', 'tel', 'search']

// Older browsers throw on :open.
const isOpenDropdown = (el) => {
    try {
        return el.matches(':open')
    } catch {
        return false
    }
}

// Enter in a modal: 'leave' it to the browser, 'stop' it, 'save', or 'ask' for a click.
// `inside`: the cursor is in the modal, not on the page behind it.
export function enterAction(e, { inside, clickOnly }) {
    if (e.key !== 'Enter' || e.defaultPrevented) return 'leave'
    if (e.ctrlKey || e.altKey || e.metaKey) return 'leave'

    const { tagName, type } = e.target
    const isBox = ['INPUT', 'SELECT', 'TEXTAREA'].includes(tagName)
    if (tagName === 'TEXTAREA' || (isBox && !inside)) return 'leave'
    if (tagName === 'SELECT' && isOpenDropdown(e.target)) return 'leave'

    // The key is still held down from opening the modal.
    if (e.repeat) return 'stop'
    if (inside && ['BUTTON', 'A'].includes(tagName)) return 'leave'
    if (clickOnly) return 'ask'
    if (e.shiftKey || (tagName === 'INPUT' && SELF_SUBMITTING.includes(type))) return 'leave'

    return 'save'
}

// For search boxes: typed text that picked nothing must not save the form around it.
export const keepEnterFromSaving = (e) => {
    if (e.key === 'Enter' && e.target.value.trim() !== '') e.preventDefault()
}
