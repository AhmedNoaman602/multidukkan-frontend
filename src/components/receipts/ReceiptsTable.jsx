import { useState } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import api from '../../api/axios'
import { useTranslation } from '../../i18n/useTranslation'
import EditReceiptModal from './EditReceiptModal'
import ReceiptRow from './ReceiptRow'
import { EDIT_COLUMN, RECEIPT_COLUMNS } from './columns'

const PAGE_BUTTON = 'flex items-center gap-1 px-4 py-2 bg-gray-800 text-gray-400 text-sm rounded-lg disabled:opacity-50 hover:bg-gray-700 transition-colors'

// What a customer paid, one row per time they paid, newest first.
export default function ReceiptsTable({ customerId }) {
    const { t, dir } = useTranslation()
    const [page, setPage] = useState(1)
    const [editing, setEditing] = useState(null)

    const { data, isLoading, isError } = useQuery({
        queryKey: ['customers', customerId, 'receipts', page],
        queryFn: () => api.get(`/customers/${customerId}/receipts`, { params: { page } }).then(res => res.data),
        placeholderData: keepPreviousData,
    })

    const receipts = data?.data ?? []
    const lastPage = data?.meta?.last_page ?? 1
    const canEdit = receipts.some(receipt => receipt.can_edit)
    const PrevIcon = dir === 'rtl' ? ChevronRight : ChevronLeft
    const NextIcon = dir === 'rtl' ? ChevronLeft : ChevronRight

    const message = isLoading ? t('common.loadingData')
        : isError && !data ? t('customers.receipts.loadFailed')
        : receipts.length === 0 ? t('customers.balance.noPaymentsYet')
        : null

    return (
        <div className="mb-6">
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
                <div className="hidden md:flex gap-3 px-4 py-3 bg-gray-800 text-xs font-medium text-gray-400 uppercase tracking-wider">
                    <div className={`grid ${RECEIPT_COLUMNS} flex-1 min-w-0 gap-x-3`}>
                        <span className="col-start-2">{t('common.date')}</span>
                        <span>{t('common.amount')}</span>
                        <span>{t('orders.payModal.method')}</span>
                        <span>{t('customers.receipts.paidTo')}</span>
                    </div>
                    {canEdit && <span className={EDIT_COLUMN} />}
                </div>
                {receipts.map(receipt => <ReceiptRow key={receipt.id} receipt={receipt} onEdit={setEditing} />)}
                {message && <p className="text-center py-16 text-gray-500">{message}</p>}
            </div>

            {lastPage > 1 && (
                <div className="flex justify-between items-center mt-4">
                    <button type="button" onClick={() => setPage(p => p - 1)} disabled={page === 1} className={PAGE_BUTTON}>
                        <PrevIcon size={16} />
                        {t('common.previous')}
                    </button>
                    <span className="text-gray-400 text-sm">{t('common.pageOf', { page, total: lastPage })}</span>
                    <button type="button" onClick={() => setPage(p => p + 1)} disabled={page >= lastPage} className={PAGE_BUTTON}>
                        {t('common.next')}
                        <NextIcon size={16} />
                    </button>
                </div>
            )}

            {editing && <EditReceiptModal receipt={editing} onClose={() => setEditing(null)} />}
        </div>
    )
}
