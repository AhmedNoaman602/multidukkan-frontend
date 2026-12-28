import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatDate, formatIdentifier } from '../../lib/format'
import { isCancelled, pluralForm } from '../../lib/receipts'
import CustomerPaymentSplit from './CustomerPaymentSplit'
import EditReceiptButton from './EditReceiptButton'
import LastChange from './LastChange'
import SupplierPaymentSplit from './SupplierPaymentSplit'
import { EDIT_COLUMN, RECEIPT_COLUMNS } from './columns'
import { KINDS } from './kinds'

// One payment. Closed: what the owner looks for. Open: where the money went and its last change.
export default function ReceiptRow({ of, receipt, editColumn, onEdit, onCancel }) {
    const { t, lang } = useTranslation()
    const [open, setOpen] = useState(false)
    const detailsId = useId()

    const paidCount = KINDS[of].paid(receipt).length
    const credit = KINDS[of].credit(receipt)
    const summary = [
        paidCount > 0 && t(`customers.receipts.invoices.${pluralForm(paidCount, lang)}`, { count: paidCount }),
        credit > 0 && t('customers.receipts.credit', { amount: formatCurrency(credit, lang) }),
    ].filter(Boolean).join(lang === 'ar' ? '، ' : ', ')

    return (
        <div className="border-t border-gray-800">
            <div className="flex items-center gap-3 px-4 py-3 hover:bg-gray-800/50 transition-colors">
                <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls={detailsId}
                    className={`grid ${RECEIPT_COLUMNS} flex-1 min-w-0 gap-x-3 gap-y-1 items-center text-start text-sm`}>
                    <ChevronDown size={18} aria-hidden="true" className={`text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`} />
                    <span className="text-gray-400">{formatDate(receipt.paid_at, lang)}</span>
                    <span className={`${isCancelled(receipt) ? 'text-gray-400 line-through' : 'text-white'} font-medium`}>{formatCurrency(receipt.amount, lang)}</span>
                    <span className="text-gray-400 col-start-2 md:col-start-auto">{t(`enums.paymentMethod.${receipt.method}`)}</span>
                    <span className="flex flex-wrap items-center gap-2 text-gray-400 col-start-2 col-span-2 md:col-start-auto md:col-span-1">
                        {summary}
                        {receipt.edited && (
                            <span className="text-xs px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400">{t('customers.receipts.edited')}</span>
                        )}
                    </span>
                </button>
                {editColumn && (
                    <div className={`${EDIT_COLUMN} text-end`}>
                        <EditReceiptButton of={of} receipt={receipt} onEdit={onEdit} />
                    </div>
                )}
            </div>
            {open && <ReceiptDetails of={of} id={detailsId} receipt={receipt} onCancel={onCancel} />}
        </div>
    )
}

function ReceiptDetails({ of, id, receipt, onCancel }) {
    const { t } = useTranslation()
    const canCancel = of === 'suppliers' && receipt.can_edit && !isCancelled(receipt)

    return (
        <div id={id} className="px-4 py-3 md:ps-12 bg-gray-800/40 text-sm space-y-2">
            {of === 'suppliers' ? <SupplierPaymentSplit receipt={receipt} /> : <CustomerPaymentSplit receipt={receipt} />}
            <div className="text-xs text-gray-400 space-y-1">
                {receipt.payment_reference && (
                    <p>
                        {t(receipt.method === 'cash' ? 'common.reference' : `enums.paymentReference.${receipt.method}`)}
                        {': '}
                        {formatIdentifier(receipt.payment_reference)}
                    </p>
                )}
                {receipt.sheet && <SheetName of={of} sheet={receipt.sheet} />}
                <LastChange receipt={receipt} />
            </div>
            {canCancel && (
                <button type="button" onClick={() => onCancel(receipt)}
                    className="px-3 py-1.5 border border-orange-500/40 hover:bg-orange-500/10 text-orange-400 text-sm rounded-lg transition-colors">
                    {t('suppliers.receipts.cancel.title')}
                </button>
            )}
        </div>
    )
}

function SheetName({ of, sheet }) {
    const { t, lang } = useTranslation()
    const name = t(KINDS[of].fromSheet, { date: formatDate(`${sheet.sheet_date}T00:00:00`, lang) })

    return (
        <p>
            {sheet.can_view
                ? <Link to={`/cash-sheets/${sheet.id}`} className="text-blue-400 hover:text-blue-300">{name}</Link>
                : name}
        </p>
    )
}
