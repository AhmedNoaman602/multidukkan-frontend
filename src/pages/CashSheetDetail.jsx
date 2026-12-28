import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import api from '../api/axios'
import BackButton from '../components/BackButton'
import LoadingSpinner from '../components/LoadingSpinner'
import CashSheetTotals from '../components/CashSheetTotals'
import SavedSheetLine from '../components/cash-sheets/SavedSheetLine'
import { SHEET_COLUMNS, SHEET_COLUMNS_WITH_EDIT } from '../components/cash-sheets/columns'
import EditReceiptModal from '../components/receipts/EditReceiptModal'
import { useTranslation } from '../i18n/useTranslation'
import { formatDateTime } from '../lib/format'
import { formatPaymentDay } from '../lib/paymentDate'

// One saved sheet as it is now. A wrong payment is corrected here; the customer, the date and the lines stay.
export default function CashSheetDetail() {
    const { id } = useParams()
    const { t, lang } = useTranslation()
    const [editing, setEditing] = useState(null)

    const { data: sheet, isLoading, isError } = useQuery({
        queryKey: ['cash-sheets', id],
        queryFn: () => api.get(`/cash-sheets/${id}`).then(res => res.data.data),
    })

    if (isLoading) return <LoadingSpinner />

    const back = (
        <div className="mb-4">
            <BackButton label={t('cashSheet.saved.back')} to="/cash-sheets" />
        </div>
    )

    if (isError || !sheet) {
        return (
            <div>
                {back}
                <p className="text-gray-400 text-sm mt-6">{t('cashSheet.saved.notFound')}</p>
            </div>
        )
    }

    const columns = sheet.lines.some(line => line.receipt?.can_edit) ? SHEET_COLUMNS_WITH_EDIT : SHEET_COLUMNS

    return (
        <div className="pb-24">
            {back}
            <div className="flex items-start justify-between gap-3">
                <h2 className="text-2xl font-bold text-white">
                    {t('cashSheet.saved.title', { date: formatPaymentDay(sheet.sheet_date, lang) })}
                </h2>
                <button
                    onClick={() => window.open(`/cash-sheets/${id}/print`, '_blank')}
                    className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                >
                    {t('cashSheet.print.button')}
                </button>
            </div>
            <p className="text-gray-400 text-sm mt-1">
                {t('cashSheet.saved.enteredBy', { name: sheet.user?.name ?? '—', time: formatDateTime(sheet.created_at, lang) })}
            </p>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mt-4">
                <CashSheetTotals rows={sheet.lines} />
                <div className={`hidden md:grid ${columns} gap-x-3 px-2 py-2 text-xs text-gray-500 border-b border-gray-800`}>
                    <span>#</span>
                    <span>{t('common.customer')}</span>
                    <span>{t('cashSheet.amount')}</span>
                    <span>{t('cashSheet.method')}</span>
                    <span>{t('cashSheet.saved.where')}</span>
                </div>
                {sheet.lines.map(line => <SavedSheetLine key={line.id} line={line} columns={columns} onEdit={setEditing} />)}
            </div>

            {editing && <EditReceiptModal of="customers" receipt={editing} onClose={() => setEditing(null)} />}
        </div>
    )
}
