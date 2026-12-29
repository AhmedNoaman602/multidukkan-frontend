import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatIdentifier } from '../../lib/format'

// Where a customer's payment went: the invoices it paid and the credit left over.
export default function CustomerPaymentSplit({ receipt }) {
    const { t, lang } = useTranslation()

    return (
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
    )
}
