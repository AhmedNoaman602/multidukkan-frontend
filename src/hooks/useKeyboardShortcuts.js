import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const PAGE_KEYS = {
    F2: '/orders/create',
    F4: '/cash-sheets/create',
}

export function useKeyboardShortcuts({onSearchOpen}) {
    const navigate = useNavigate()

    useEffect(() => {
        const handleKeyDown = (e) => {
            const page = PAGE_KEYS[e.code]
            if (page && !e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey) {
                e.preventDefault()
                if (!e.repeat) navigate(page)
                return
            }

            if (e.ctrlKey && e.code === 'KeyK') {
                e.preventDefault()
                onSearchOpen()
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [navigate,onSearchOpen])
}
