// The colour theme, kept per device in localStorage and applied as a class on <html>
// (theme-grey …); dark is the default and has no class. index.html applies the saved
// theme before the first paint, so keep its list of names in step with THEMES.

export const THEMES = ['dark', 'grey', 'light']
const KEY = 'theme'
const EVENT = 'themechange'

export function readTheme(storage = globalThis.localStorage) {
    try {
        const theme = storage?.getItem(KEY)
        return THEMES.includes(theme) ? theme : 'dark'
    } catch {
        return 'dark'
    }
}

export function applyTheme(theme, root = globalThis.document?.documentElement) {
    if (!root) return
    THEMES.forEach(name => root.classList.remove(`theme-${name}`))
    if (theme !== 'dark') root.classList.add(`theme-${theme}`)
}

export function saveTheme(theme, storage = globalThis.localStorage, root) {
    if (!THEMES.includes(theme)) return
    storage.setItem(KEY, theme)
    applyTheme(theme, root)
    globalThis.dispatchEvent?.(new Event(EVENT))
}

export const onThemeChange = (listener) => {
    globalThis.addEventListener?.(EVENT, listener)
    return () => globalThis.removeEventListener?.(EVENT, listener)
}
