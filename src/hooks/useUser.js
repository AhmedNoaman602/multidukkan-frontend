import { useMemo, useSyncExternalStore } from 'react'

const EVENT = 'userchange'

// Every save of the signed-in user goes through here, so screens using useUser() redraw.
export function saveUser(user) {
    localStorage.setItem('user', JSON.stringify(user))
    window.dispatchEvent(new Event(EVENT))
}

const subscribe = (onChange) => {
    window.addEventListener(EVENT, onChange)
    return () => window.removeEventListener(EVENT, onChange)
}

const read = () => localStorage.getItem('user')

export function useUser() {
    const raw = useSyncExternalStore(subscribe, read)
    return useMemo(() => JSON.parse(raw || '{}'), [raw])
}
