import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatIdentifier, formatNumber } from '../../lib/format'

const cell = 'border border-gray-700 px-2 py-1.5 align-top'

// The sheet's lines on paper, in the bordered style of the printed invoice.
export default function PrintedSheetTable({ lines }) {
    const { t, lang } = useTranslation()

    return (
        <table className="invoice-grid w-full border-collapse text-sm mb-4">
            <thead>
                <tr className="bg-gray-200 text-gray-900">
                    <th className={`${cell} w-8 text-center`}>#</th>
                    <th className={`${cell} text-start`}>{t('common.customer')}</th>
                    <th className={`${cell} text-start`}>{t('cashSheet.method')}</th>
                    <th className={`${cell} text-end`}>{t('cashSheet.amount')}</th>
                    <th className={`${cell} text-start`}>{t('cashSheet.saved.where')}</th>
                </tr>
            </thead>
            <tbody>
                {lines.map(line => (
                    <tr key={line.id} className="text-gray-900">
                        <td className={`${cell} text-center`}>{formatNumber(line.position)}</td>
                        <td className={cell}>{line.customer.name}</td>
                        <td className={cell}>{t(`enums.paymentMethod.${line.method}`)}</td>
                        <td className={`${cell} text-end whitespace-nowrap font-medium`}>
                            {formatCurrency(line.amount, lang)}
                            {line.receipt?.edited && <div className="text-xs font-normal">({t('customers.receipts.edited')})</div>}
                        </td>
                        <td className={cell}>
                            {(line.invoices ?? []).map(invoice => (
                                <div key={invoice.payment_id}>
                                    {t('cashSheet.saved.invoice', { number: formatIdentifier(invoice.invoice_number) })}
                                    {' · '}{formatCurrency(invoice.amount, lang)}
                                    {invoice.invoice_cancelled && ` (${t('cashSheet.saved.cancelled')})`}
                                    {Number(invoice.refunded_amount) > 0 && ` (${t('cashSheet.saved.refunded', { amount: formatCurrency(invoice.refunded_amount, lang) })})`}
                                </div>
                            ))}
                            {Number(line.credit_amount) > 0 && (
                                <div>{t('cashSheet.saved.credit', { amount: formatCurrency(line.credit_amount, lang) })}</div>
                            )}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}
