import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatIdentifier, formatNumber } from '../../lib/format'
import { SHEET_KINDS } from './kinds'

const cell = 'border border-gray-700 px-2 py-1.5 align-top'

// The sheet's lines on paper, in the bordered style of the printed invoice.
export default function PrintedSheetTable({ of, lines }) {
    const { t, lang } = useTranslation()
    const { party, credit } = SHEET_KINDS[of]

    return (
        <table className="invoice-grid w-full border-collapse text-sm mb-4">
            <thead>
                <tr className="bg-gray-200 text-gray-900">
                    <th className={`${cell} w-8 text-center`}>#</th>
                    <th className={`${cell} text-start`}>{t(party)}</th>
                    <th className={`${cell} text-start`}>{t('cashSheet.method')}</th>
                    <th className={`${cell} text-end`}>{t('cashSheet.amount')}</th>
                    <th className={`${cell} text-start`}>{t('cashSheet.saved.where')}</th>
                </tr>
            </thead>
            <tbody>
                {lines.map((line, index) => (
                    <tr key={line.id} className="text-gray-900">
                        <td className={`${cell} text-center`}>{formatNumber(index + 1)}</td>
                        <td className={cell}>{line.name}</td>
                        <td className={cell}>{t(`enums.paymentMethod.${line.method}`)}</td>
                        <td className={`${cell} text-end whitespace-nowrap font-medium`}>
                            {formatCurrency(line.amount, lang)}
                            {line.receipt?.edited && <div className="text-xs font-normal">({t('customers.receipts.edited')})</div>}
                        </td>
                        <td className={cell}>
                            {line.paid.map(invoice => (
                                <div key={invoice.id}>
                                    {t('cashSheet.saved.invoice', { number: formatIdentifier(invoice.number) })}
                                    {' · '}{formatCurrency(invoice.amount, lang)}
                                    {invoice.cancelled &&` (${t('cashSheet.saved.cancelled')})`}
                                    {invoice.refunded > 0 && ` (${t('cashSheet.saved.refunded', { amount: formatCurrency(invoice.refunded, lang) })})`}
                                </div>
                            ))}
                            {line.credit > 0 && (
                                <div>{t(credit, { amount: formatCurrency(line.credit, lang) })}</div>
                            )}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}
