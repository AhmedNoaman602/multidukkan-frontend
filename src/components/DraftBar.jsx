import { useTranslation } from '../i18n/useTranslation'
import { formatNumber } from '../lib/format'

// Shown when a new invoice or purchase opens with an unsaved draft, so it is never restored silently.
export default function DraftBar({ message, count, onContinue, onStartOver }) {
    const { t } = useTranslation()

    return (
        <div role="status" className="mb-4 px-4 py-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-yellow-200">
                {message} · {t('common.draftBar.items', { count: formatNumber(count) })}
            </p>
            <div className="flex gap-2 shrink-0">
                <button type="button" onClick={onContinue}
                    className="px-3 py-1.5 text-sm rounded-lg bg-blue-600 hover:bg-blue-500 text-white">
                    {t('common.draftBar.continue')}
                </button>
                <button type="button" onClick={onStartOver}
                    className="px-3 py-1.5 text-sm rounded-lg border border-gray-600 text-gray-200 hover:bg-gray-800">
                    {t('common.draftBar.startOver')}
                </button>
            </div>
        </div>
    )
}
