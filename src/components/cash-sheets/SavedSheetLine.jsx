import { Link } from 'react-router-dom'
import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatIdentifier, formatNumber } from '../../lib/format'
import CancelReceiptButton from '../receipts/CancelReceiptButton'
import EditReceiptButton from '../receipts/EditReceiptButton'
import LastChange from '../receipts/LastChange'
import { SHEET_KINDS } from './kinds'

// One saved line and where its money went: the invoices it paid (as they are now) and the credit left over.
// A line saved before receipts existed has no receipt, so it can't be corrected.
export default function SavedSheetLine({ of, line, columns, onEdit, onCancel }) {
    const { t, lang } = useTranslation()
    const { receipt, cancelled } = line

    return (
        <div className={`grid ${columns} gap-x-3 gap-y-1 items-start px-2 py-3 border-b border-gray-800 text-sm`}>
            <span className="text-gray-500">{formatNumber(line.position)}</span>
            <span className={cancelled ? 'text-gray-400 truncate line-through' : 'text-white truncate'}>{line.name}</span>
            <span className={`flex flex-col items-start gap-1 ${cancelled ? 'text-gray-400' : 'text-white'} font-medium`}>
                {cancelled ? <span className="line-through">{formatCurrency(line.amount, lang)}</span> : formatCurrency(line.amount, lang)}
                {cancelled && (
                    <span className="text-xs px-2 py-0.5 rounded bg-red-500/10 text-red-400">{t('cashSheet.saved.cancelled')}</span>
                )}
                {receipt?.edited && !cancelled && (
                    <span className="text-xs px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400">{t('customers.receipts.edited')}</span>
                )}
            </span>
            <span className="text-gray-400 col-start-2 md:col-start-auto">{t(`enums.paymentMethod.${line.method}`)}</span>
            <div className="flex flex-col gap-1 col-start-2 col-span-2 md:col-start-auto md:col-span-1">
                {line.paid.map(invoice => (
                    <span key={invoice.id} className="flex flex-wrap items-center gap-2">
                        {invoice.to ? (
                            <Link to={invoice.to} className="text-blue-400 hover:text-blue-300">
                                {t('cashSheet.saved.invoice', { number: formatIdentifier(invoice.number) })}
                            </Link>
                        ) : (
                            <span className="text-gray-500 line-through">{t('cashSheet.saved.invoice', { number: formatIdentifier(invoice.number) })}</span>
                        )}
                        <span className={cancelled ? 'text-gray-500 line-through' : 'text-gray-300'}>{formatCurrency(invoice.amount, lang)}</span>
                        {invoice.cancelled && !cancelled && (
                            <span className="text-xs px-2 py-0.5 rounded bg-red-500/10 text-red-400">{t('cashSheet.saved.cancelled')}</span>
                        )}
                        {invoice.refunded > 0 && (
                            <span className="text-xs text-gray-400">{t('cashSheet.saved.refunded', { amount: formatCurrency(invoice.refunded, lang) })}</span>
                        )}
                    </span>
                ))}
                {line.credit > 0 && (
                    <span className={cancelled ? 'text-gray-500 line-through' : 'w-fit text-xs px-2 py-0.5 rounded bg-green-500/10 text-green-400'}>
                        {t(SHEET_KINDS[of].credit, { amount: formatCurrency(line.credit, lang) })}
                    </span>
                )}
                {receipt && <LastChange receipt={receipt} />}
            </div>
            {receipt?.can_edit && !cancelled && (
                <div className={of === 'suppliers'
                    ? 'flex flex-wrap gap-2 md:justify-end col-start-2 col-span-2 md:col-start-auto md:col-span-1'
                    : 'col-start-2 col-span-2 md:col-start-auto md:col-span-1 md:text-end'}>
                    <EditReceiptButton of={of} receipt={receipt} onEdit={onEdit} />
                    <CancelReceiptButton of={of} receipt={receipt} onCancel={onCancel} />
                </div>
            )}
        </div>
    )
}
