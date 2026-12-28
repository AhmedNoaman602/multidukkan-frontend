import { Link } from 'react-router-dom'
import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatIdentifier, formatNumber } from '../../lib/format'
import EditReceiptButton from '../receipts/EditReceiptButton'
import LastChange from '../receipts/LastChange'

// One saved line and where its money went: the invoices it paid (as they are now) and the credit left over.
// A line saved before receipts existed has no receipt, so it can't be corrected.
export default function SavedSheetLine({ line, columns, onEdit }) {
    const { t, lang } = useTranslation()
    const credit = Number(line.credit_amount)
    const receipt = line.receipt

    return (
        <div className={`grid ${columns} gap-x-3 gap-y-1 items-start px-2 py-3 border-b border-gray-800 text-sm`}>
            <span className="text-gray-500">{formatNumber(line.position)}</span>
            <span className="text-white truncate">{line.customer.name}</span>
            <span className="flex flex-col items-start gap-1 text-white font-medium">
                {formatCurrency(line.amount, lang)}
                {receipt?.edited && (
                    <span className="text-xs px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400">{t('customers.receipts.edited')}</span>
                )}
            </span>
            <span className="text-gray-400 col-start-2 md:col-start-auto">{t(`enums.paymentMethod.${line.method}`)}</span>
            <div className="flex flex-col gap-1 col-start-2 col-span-2 md:col-start-auto md:col-span-1">
                {(line.invoices ?? []).map(invoice => (
                    <span key={invoice.payment_id} className="flex flex-wrap items-center gap-2">
                        {invoice.invoice_cancelled ? (
                            <span className="text-gray-500 line-through">{t('cashSheet.saved.invoice', { number: formatIdentifier(invoice.invoice_number) })}</span>
                        ) : (
                            <Link to={`/orders/${invoice.order_id}`} className="text-blue-400 hover:text-blue-300">
                                {t('cashSheet.saved.invoice', { number: formatIdentifier(invoice.invoice_number) })}
                            </Link>
                        )}
                        <span className="text-gray-300">{formatCurrency(invoice.amount, lang)}</span>
                        {invoice.invoice_cancelled && (
                            <span className="text-xs px-2 py-0.5 rounded bg-red-500/10 text-red-400">{t('cashSheet.saved.cancelled')}</span>
                        )}
                        {Number(invoice.refunded_amount) > 0 && (
                            <span className="text-xs text-gray-400">{t('cashSheet.saved.refunded', { amount: formatCurrency(invoice.refunded_amount, lang) })}</span>
                        )}
                    </span>
                ))}
                {credit > 0 && (
                    <span className="w-fit text-xs px-2 py-0.5 rounded bg-green-500/10 text-green-400">
                        {t('cashSheet.saved.credit', { amount: formatCurrency(credit, lang) })}
                    </span>
                )}
                {receipt && <LastChange receipt={receipt} />}
            </div>
            {receipt?.can_edit && (
                <div className="col-start-2 col-span-2 md:col-start-auto md:col-span-1 md:text-end">
                    <EditReceiptButton of="customers" receipt={receipt} onEdit={onEdit} />
                </div>
            )}
        </div>
    )
}
