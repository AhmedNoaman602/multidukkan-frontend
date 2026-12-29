import { useState } from 'react'
import { useSettledText } from '../../hooks/useLookup'
import { usePages } from '../../hooks/usePages'
import { useTranslation } from '../../i18n/useTranslation'
import Pager from '../balance/Pager'
import SearchHeading from '../balance/SearchHeading'
import CancelSupplierPaymentModal from './CancelSupplierPaymentModal'
import EditReceiptModal from './EditReceiptModal'
import ReceiptRow from './ReceiptRow'
import { EDIT_COLUMN, RECEIPT_COLUMNS } from './columns'
import { KINDS } from './kinds'

// What a customer paid or a supplier was paid, one row per time, newest first.
export default function ReceiptsTable({ of, id }) {
    const { t } = useTranslation()
    const [editing, setEditing] = useState(null)
    const [cancelling, setCancelling] = useState(null)
    const [text, setText] = useState('')
    const search = useSettledText(text.trim())
    const { data, isLoading, isError, isPlaceholderData, page, lastPage, setPage } =
        usePages([of, id, 'receipts'], `/${of}/${id}/receipts`, search)

    const receipts = data?.data ?? []
    const canEdit = receipts.some(receipt => receipt.can_edit)

    const message = receipts.length > 0 ? null
        : isLoading || isPlaceholderData ? t('common.loadingData')
        : isError && !data ? t('customers.receipts.loadFailed')
        : search ? t('customers.receipts.noResultsFor', { query: search })
        : t('customers.balance.noPaymentsYet')

    return (
        <div className="mb-6">
            <SearchHeading title={t('common.payments')} text={text} onSearch={setText}
                placeholder={t(KINDS[of].searchPlaceholder)} />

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
                {receipts.map(receipt => (
                    <ReceiptRow key={receipt.id} of={of} receipt={receipt} editColumn={canEdit}
                        onEdit={setEditing} onCancel={setCancelling} />
                ))}
                {message && <p className="text-center py-16 text-gray-500">{message}</p>}
            </div>

            <Pager page={page} lastPage={lastPage} onPage={setPage} />

            {editing && <EditReceiptModal of={of} receipt={editing} onClose={() => setEditing(null)} />}
            {cancelling && <CancelSupplierPaymentModal receipt={cancelling} onClose={() => setCancelling(null)} />}
        </div>
    )
}
