import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency } from '../../lib/format'

const cell = 'border border-gray-700 px-3 py-1.5'

// rows: [{ label, amount, negative?, strong?, tone? }]
export default function InvoiceTotals({ rows }) {
    const { lang } = useTranslation()

    return (
        <div className="flex justify-end mb-4">
            <table className="invoice-grid border-collapse text-sm w-64">
                <tbody>
                    {rows.map(row => (
                        <tr key={row.label} className={row.strong ? 'bg-gray-200 font-bold text-base' : ''}>
                            <td className={`${cell} text-gray-900`}>{row.label}</td>
                            <td className={`${cell} text-end whitespace-nowrap ${row.tone ?? 'text-gray-900'}`}>
                                {row.negative ? '- ' : ''}{formatCurrency(row.amount, lang)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
