import { useEffect, useState } from 'react'
import { useTranslation } from '../i18n/useTranslation'

export default function OfflineBanner() {
    const { t } = useTranslation()
    const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false)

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
