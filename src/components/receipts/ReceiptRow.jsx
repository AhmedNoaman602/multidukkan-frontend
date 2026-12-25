import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatDate, formatIdentifier } from '../../lib/format'
import { lastChanges, pluralForm } from '../../lib/receipts'
import { EDIT_COLUMN, RECEIPT_COLUMNS } from './columns'

// One payment. Closed: what the owner looks for. Open: where the money went and its last change.
export default function ReceiptRow({ receipt, onEdit }) {
    const { t, lang } = useTranslation()
    const [open, setOpen] = useState(false)
    const detailsId = useId()

    const invoices = receipt.invoices
    const credit = Number(receipt.credit_amount)
    const summary = [
        invoices.length > 0 && t(`customers.receipts.invoices.${pluralForm(invoices.length, lang)}`, { count: invoices.length }),
        credit > 0 && t('customers.receipts.credit', { amount: formatCurrency(credit, lang) }),
    ].filter(Boolean).join(lang === 'ar' ? '، ' : ', ')

    return (
        <div className="border-t border-gray-800">
            <div className="flex items-center gap-3 px-4 py-3 hover:bg-gray-800/50 transition-colors">
                <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls={detailsId}
                    className={`grid ${RECEIPT_COLUMNS} flex-1 min-w-0 gap-x-3 gap-y-1 items-center text-start text-sm`}>
                    <ChevronDown size={18} aria-hidden="true" className={`text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`} />
                    <span className="text-gray-400">{formatDate(receipt.paid_at, lang)}</span>
                    <span className="text-white font-medium">{formatCurrency(receipt.amount, lang)}</span>
                    <span className="text-gray-400 col-start-2 md:col-start-auto">{t(`enums.paymentMethod.${receipt.method}`)}</span>
                    <span className="flex flex-wrap items-center gap-2 text-gray-400 col-start-2 col-span-2 md:col-start-auto md:col-span-1">
                        {summary}
                        {receipt.edited && (
                            <span className="text-xs px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400">{t('customers.receipts.edited')}</span>
                        )}
                    </span>
                </button>
                {receipt.can_edit && (
                    <div className={`${EDIT_COLUMN} text-end`}>
                        {receipt.edit_blocked ? (
                            <span className="text-xs text-gray-500">{t(`customers.receipts.blocked.${receipt.edit_blocked}`)}</span>
                        ) : (
                            <button type="button" onClick={() => onEdit(receipt)}
                                className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-lg transition-colors">
                                {t('common.edit')}
                            </button>
                        )}
                    </div>
                )}
            </div>
            {open && <ReceiptDetails id={detailsId} receipt={receipt} />}
        </div>
    )
}

function ReceiptDetails({ id, receipt }) {
    const { t, lang } = useTranslation()

    const show = {
        amount: value => formatCurrency(value, lang),
        method: value => t(`enums.paymentMethod.${value}`),
        reference: value => (value ? formatIdentifier(value) : t('customers.receipts.noReference')),
    }

    return (
        <div id={id} className="px-4 py-3 md:ps-12 bg-gray-800/40 text-sm space-y-2">
            <div className="max-w-sm space-y-1">
                {receipt.invoices.map(invoice => (
                    <div key={invoice.payment_id} className="flex justify-between gap-3">
                        <span className="flex flex-wrap items-center gap-2 text-gray-400">
                            {t('cashSheet.saved.invoice', { number: formatIdentifier(invoice.invoice_number) })}
                            {invoice.invoice_cancelled && (
                                <span className="text-xs px-2 py-0.5 rounded bg-red-500/10 text-red-400">{t('cashSheet.saved.cancelled')}</span>
                            )}
                            {Number(invoice.refunded_amount) > 0 && (
                                <span className="text-xs text-orange-400">
                                    {t('cashSheet.saved.refunded', { amount: formatCurrency(invoice.refunded_amount, lang) })}
                                </span>
                            )}
                        </span>
                        <span className="text-white">{formatCurrency(invoice.amount, lang)}</span>
                    </div>
                ))}
                {Number(receipt.credit_amount) > 0 && (
                    <div className="flex justify-between gap-3 text-green-400">
                        <span>{t('customers.receipts.keptAsCredit')}</span>
                        <span>{formatCurrency(receipt.credit_amount, lang)}</span>
                    </div>
                )}
            </div>
            <div className="text-xs text-gray-400 space-y-1">
                {receipt.payment_reference && (
                    <p>
                        {t(receipt.method === 'cash' ? 'common.reference' : `enums.paymentReference.${receipt.method}`)}
                        {': '}
                        {formatIdentifier(receipt.payment_reference)}
                    </p>
                )}
                {receipt.sheet && <SheetName sheet={receipt.sheet} />}
                {lastChanges(receipt).map(({ field, from, to }) => (
                    <p key={field}>
                        {t('customers.receipts.change', {
                            from: show[field](from),
                            to: show[field](to),
                            name: receipt.edited.by,
                            date: formatDate(receipt.edited.at, lang),
                        })}
                    </p>
                ))}
            </div>
        </div>
    )
}

function SheetName({ sheet }) {
    const { t, lang } = useTranslation()
    const name = t('customers.receipts.fromSheet', { date: formatDate(`${sheet.sheet_date}T00:00:00`, lang) })

    return (
        <p>
            {sheet.can_view
                ? <Link to={`/cash-sheets/${sheet.id}`} className="text-blue-400 hover:text-blue-300">{name}</Link>
                : name}
        </p>
    )
}
