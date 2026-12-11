// Pages that draw a line twice (a desktop table and mobile cards, one hidden by CSS) have two
// inputs with the same data attribute; the first one in the page may be the hidden one.
export function focusVisible(selector, { select = false } = {}) {
    const el = [...document.querySelectorAll(selector)].find(input => input.offsetParent !== null)
    if (!el) return
    el.focus()
    if (select) el.select?.()
}
