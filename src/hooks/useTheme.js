import { useSyncExternalStore } from 'react'
import { onThemeChange, readTheme, saveTheme } from '../lib/theme'

// The current theme and a setter; every switch on screen updates together.
export function useTheme() {
    const theme = useSyncExternalStore(onThemeChange, () => readTheme())
    return { theme, setTheme: saveTheme }
}
