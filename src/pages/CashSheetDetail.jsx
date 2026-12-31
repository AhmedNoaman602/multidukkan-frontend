import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import api from '../api/axios'
import BackButton from '../components/BackButton'
import LoadingSpinner from '../components/LoadingSpinner'
import CashSheetTotals from '../components/CashSheetTotals'
import SavedSheetLine from '../components/cash-sheets/SavedSheetLine'
import { SHEET_COLUMNS, SHEET_COLUMNS_WITH_CANCEL, SHEET_COLUMNS_WITH_EDIT } from '../components/cash-sheets/columns'
import { SHEET_KINDS, countedLines } from '../components/cash-sheets/kinds'
import CancelSupplierPaymentModal from '../components/receipts/CancelSupplierPaymentModal'
import EditReceiptModal from '../components/receipts/EditReceiptModal'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { formatDateTime } from '../lib/format'
import { formatPaymentDay } from '../lib/paymentDate'

// One saved sheet as it is now. A wrong payment is corrected here; the customer or supplier, the date and the lines stay.
export default function CashSheetDetail({ of }) {
    const { id } = useParams()
    const { showToast } = useToast()
    const { t, lang } = useTranslation()
    const { path, queryKey, party, readLine } = SHEET_KINDS[of]
    const [editing, setEditing] = useState(null)
    const [cancelling, setCancelling] = useState(null)

    const { data: sheet, isLoading, isError } = useQuery({
        queryKey: [queryKey, id],
        queryFn: () => api.get(`${path}/${id}`).then(res => res.data.data),
    })

    useEffect(() => {
        if (isError) showToast(t('cashSheet.saved.loadFailed'), 'error')
    }, [isError, showToast, t])

    if (isLoading) return <LoadingSpinner />

    const back = (
        <div className="mb-4">
            <BackButton label={t('cashSheet.saved.back')} to={path} />
        </div>
    )

    if (!sheet) {
        return (
            <div>
                {back}
                <p className="text-gray-400 text-sm mt-6">{t('cashSheet.saved.loadFailed')}</p>
            </div>
        )
    }

    const lines = sheet.lines.map(readLine)
    const canEdit = lines.some(line => line.receipt?.can_edit && !line.cancelled)
    const columns = !canEdit ? SHEET_COLUMNS : of === 'suppliers' ? SHEET_COLUMNS_WITH_CANCEL : SHEET_COLUMNS_WITH_EDIT

    return (
        <div className="pb-24">
            {back}
            <div className="flex items-start justify-between gap-3">
                <h2 className="text-2xl font-bold text-white">
                    {t('cashSheet.saved.title', { date: formatPaymentDay(sheet.sheet_date, lang) })}
                </h2>
                <button
                    onClick={() => window.open(`${path}/${id}/print`, '_blank')}
                    className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                >
                    {t('cashSheet.print.button')}
                </button>
            </div>
            <p className="text-gray-400 text-sm mt-1">
                {t('cashSheet.saved.enteredBy', { name: sheet.user?.name ?? '—', time: formatDateTime(sheet.created_at, lang) })}
            </p>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mt-4">
                <CashSheetTotals rows={countedLines(lines)} />
                <div className={`hidden md:grid ${columns} gap-x-3 px-2 py-2 text-xs text-gray-500 border-b border-gray-800`}>
                    <span>#</span>
                    <span>{t(party)}</span>
                    <span>{t('cashSheet.amount')}</span>
                    <span>{t('cashSheet.method')}</span>
                    <span>{t('cashSheet.saved.where')}</span>
                </div>
                {lines.map(line => (
                    <SavedSheetLine key={line.id} of={of} line={line} columns={columns} onEdit={setEditing} onCancel={setCancelling} />
                ))}
            </div>

            {editing && <EditReceiptModal of={of} receipt={editing} onClose={() => setEditing(null)} />}
            {cancelling && <CancelSupplierPaymentModal receipt={cancelling} onClose={() => setCancelling(null)} />}
        </div>
    )
}
