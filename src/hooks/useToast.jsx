import { createContext, useCallback, useContext, useState } from 'react'

const ToastContext = createContext(null)

export  function ToastProvider({ children }) {
    const [toast, setToast] = useState({ message: '', type: 'error' })

    // Pages show a failed load from an effect that watches showToast: a new function per render would loop.
    const showToast = useCallback((message, type = 'error') => {
        setToast({ message, type })
    }, [])

    const hideToast = useCallback(() => {
        setToast({ message: '', type: 'error' })
    }, [])

    return (
        <ToastContext.Provider value={{ showToast, hideToast, toast }}>
            {children}
        </ToastContext.Provider>
    )
}

export function useToast() {
    const context = useContext(ToastContext)
    return context
}