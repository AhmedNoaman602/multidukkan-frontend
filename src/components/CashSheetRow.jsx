import { useTranslation } from '../i18n/useTranslation'
import { formatCurrency } from '../lib/format'
import { canEdit } from '../lib/cashSheet'

const COLUMNS = 'grid-cols-[2rem_minmax(0,1fr)_auto] md:grid-cols-[2rem_minmax(0,2fr)_8rem_8rem_minmax(0,1fr)_4rem]'

const STATUS_STYLE = {
    saved: 'text-green-400',
    alreadySaved: 'text-green-400',
    uncertain: 'text-yellow-400',
    failed: 'text-red-400',
    saving: 'text-blue-400',
}

// One payment in the sheet's list. ✎ / ✕ show only while it can still change.
export default function CashSheetRow({ row, number, locked, editing, latest, onEdit, onRemove }) {
    const { t } = useTranslation()
    const editable = canEdit(row) && !locked

    const statusText = row.status === 'failed' ? row.message || t('cashSheet.status.failed')
        : row.status === 'uncertain' ? t('common.paymentUncertain')
        : row.status === 'alreadySaved' ? t('common.paymentAlreadySaved')
        : row.status === 'draft' ? ''
        : t(`cashSheet.status.${row.status}`)

    const tint = editing ? 'bg-yellow-500/10' : latest ? 'bg-blue-500/10' : ''

    return (
        <div className={`grid ${COLUMNS} gap-x-3 gap-y-1 items-center px-2 py-2 rounded-lg border-b border-gray-800 text-sm ${tint}`}>
            <span className="text-gray-500">{number}</span>
            <span className="text-white truncate">{row.customer.name}</span>
            <span className="text-white font-medium">{formatCurrency(Number(row.amount))}</span>
            <span className="text-gray-400 col-start-2 md:col-start-auto">{t(`enums.paymentMethod.${row.method}`)}</span>
            <span className={`text-xs col-start-2 md:col-start-auto ${STATUS_STYLE[row.status] ?? ''}`}>{statusText}</span>
            <span className="flex gap-3 justify-end col-start-3 row-start-2 md:col-start-auto md:row-start-auto">
                {editable && (
                    <>
                        <button
                            type="button"
                            onClick={onEdit}
                            title={t('cashSheet.editRow')}
                            aria-label={t('cashSheet.editRow')}
                            className="text-gray-500 hover:text-blue-400 transition-colors"
                        >
                            ✎
                        </button>
                        <button
                            type="button"
                            onClick={onRemove}
                            title={t('cashSheet.removeRow')}
                            aria-label={t('cashSheet.removeRow')}
                            className="text-gray-500 hover:text-red-400 transition-colors"
                        >
                            ✕
                        </button>
                    </>
                )}
            </span>
        </div>
    )
}
