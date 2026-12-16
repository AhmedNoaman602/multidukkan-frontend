import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { X } from 'lucide-react'
import { useTranslation } from '../i18n/useTranslation'
import { useToast } from '../hooks/useToast'

export default function OfflineBanner() {
    const { t } = useTranslation()
    const { showToast } = useToast()
    const { pathname } = useLocation()
    const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false)
    const [dismissed, setDismissed] = useState(false)
    const wasOffline = useRef(offline)

    useEffect(() => {
        const goOffline = () => setOffline(true)
        const goOnline = () => {
            setOffline(false)
            setDismissed(false)
        }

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

    if (!offline || dismissed) return null

    const onAuthPage = ['/login', '/register'].includes(pathname)

    return (
        <div
            role="status"
            className={`no-print fixed bottom-0 inset-x-0 ${onAuthPage ? '' : 'lg:start-64'} z-[60] bg-amber-500 text-gray-950 text-sm font-medium text-center px-10 py-2 shadow-lg`}
        >
            {t(onAuthPage ? 'common.offlineSignedOut' : 'common.offline')}
            <button
                type="button"
                onClick={() => setDismissed(true)}
                aria-label={t('common.close')}
                className="absolute end-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-amber-600"
            >
                <X size={16} />
            </button>
        </div>
    )
}
