// Boxes that keep the Tab key to themselves on a page that uses it as a shortcut: in a date it
// steps through day, month and year.
export const needsTab = (target) => target.tagName === 'TEXTAREA' || ['date', 'month'].includes(target.type)

// For a <form>'s onKeyDown: Shift+Enter moves to the next box instead of submitting the form
// (browsers submit on Shift+Enter like on Enter). On the last box it does nothing; in a
// textarea Shift+Enter still makes a new line.
export function nextFieldOnShiftEnter(e) {
    if (e.key !== 'Enter' || !e.shiftKey || e.target.tagName === 'TEXTAREA') return
    e.preventDefault()
    const fields = [...e.currentTarget.querySelectorAll('input, select, textarea')]
        .filter(f => !f.disabled && f.type !== 'hidden' && f.offsetParent !== null)
    const next = fields[fields.indexOf(e.target) + 1]
    if (fields.includes(e.target) && next) next.focus()
}
