import { useEffect, useRef, useState } from 'react'
import { useTranslation } from '../i18n/useTranslation'
import { useToast } from '../hooks/useToast'

export default function OfflineBanner() {
    const { t } = useTranslation()
    const { showToast } = useToast()
    const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false)
    const wasOffline = useRef(offline)

    useEffect(() => {
        const goOffline = () => setOffline(true)
        const goOnline = () => setOffline(false)

        window.addEventListener('offline', goOffline)
        window.addEventListener('online', goOnline)

        return () => {
            window.removeEventListener('offline', goOffline)
            window.removeEventListener('online', goOnline)
        }
    }, [])

    useEffect(() => {
        if (wasOffline.current && !offline) showToast(t('common.backOnline'), 'success')
        wasOffline.current = offline
    }, [offline, showToast, t])

    if (!offline) return null

    return (
        <div
            role="status"
            className="no-print fixed top-0 inset-x-0 z-[60] bg-amber-500 text-gray-950 text-sm font-medium text-center px-4 py-2 shadow-lg"
        >
            {t('common.offline')}
        </div>
    )
}
