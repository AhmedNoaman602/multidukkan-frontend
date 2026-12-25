import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

const PAGE_BUTTON = 'flex items-center gap-1 px-4 py-2 bg-gray-800 text-gray-400 text-sm rounded-lg disabled:opacity-50 hover:bg-gray-700 transition-colors'

export default function Pager({ page, lastPage, onPage }) {
    const { t, dir } = useTranslation()
    if (lastPage <= 1) return null

    const PrevIcon = dir === 'rtl' ? ChevronRight : ChevronLeft
    const NextIcon = dir === 'rtl' ? ChevronLeft : ChevronRight

    return (
        <div className="flex justify-between items-center mt-4">
            <button type="button" onClick={() => onPage(page - 1)} disabled={page === 1} className={PAGE_BUTTON}>
                <PrevIcon size={16} />
                {t('common.previous')}
            </button>
            <span className="text-gray-400 text-sm">{t('common.pageOf', { page, total: lastPage })}</span>
            <button type="button" onClick={() => onPage(page + 1)} disabled={page >= lastPage} className={PAGE_BUTTON}>
                {t('common.next')}
                <NextIcon size={16} />
            </button>
        </div>
    )
}
