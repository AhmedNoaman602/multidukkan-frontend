import { useEffect, useState } from 'react'
import { changedFields, readDraft } from '../lib/draft'

// Form values that come back when a modal is closed and opened again. Use one key per record;
// without a key nothing is saved. Call draft.clear() after a successful save.
export function useModalDraft(key, start) {
    const storageKey = key && `modalDraft:${key}`
    const [changes, setChanges] = useState(() => (storageKey ? readDraft(storageKey) : {}))
    const [restored, setRestored] = useState(() => Object.keys(changes).length > 0)

    useEffect(() => {
        if (!storageKey) return
        if (Object.keys(changes).length > 0) sessionStorage.setItem(storageKey, JSON.stringify(changes))
        else sessionStorage.removeItem(storageKey)
    }, [storageKey, changes])

    // Accepts some or all of the fields, or a function of the current values.
    const setValues = (next) => setChanges(saved => {
        const current = { ...start, ...saved }
        const fields = typeof next === 'function' ? next(current) : next
        return changedFields({ ...current, ...fields }, start)
    })

    const clear = () => {
        if (storageKey) sessionStorage.removeItem(storageKey)
        setChanges({})
        setRestored(false)
    }

    return [{ ...start, ...changes }, setValues, { restored, clear }]
}
