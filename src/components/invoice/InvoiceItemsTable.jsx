import { useTranslation } from '../../i18n/useTranslation'
import { formatNumber, formatPriceNumber, formatTotalNumber } from '../../lib/format'

const cell = 'border border-gray-700 px-2 py-1.5'

// The printed invoice's lines as a full grid: every cell bordered and the header shaded, so the
// columns survive on paper even with the printer's "background graphics" switched off.
export default function InvoiceItemsTable({ items }) {
    const { t, lang } = useTranslation()

    return (
        <table className="invoice-grid w-full border-collapse mb-4 text-sm">
            <thead>
                <tr className="bg-gray-200 text-gray-900">
                    <th className={`${cell} w-8 text-center`}>#</th>
                    <th className={`${cell} text-start`}>{t('common.product')}</th>
                    <th className={`${cell} text-center`}>{t('common.quantity')}</th>
                    <th className={`${cell} text-center`}>{t('common.unit')}</th>
                    <th className={`${cell} text-end`}>{t('orders.unitPrice')}</th>
                    <th className={`${cell} text-end`}>{t('common.total')}</th>
                </tr>
            </thead>
            <tbody className="text-gray-900">
                {items.map((item, index) => (
                    <tr key={index}>
                        <td className={`${cell} text-center`}>{formatNumber(index + 1)}</td>
                        <td className={cell}>{item.product_name}</td>
                        <td className={`${cell} text-center`}>{formatNumber(item.quantity)}</td>
                        <td className={`${cell} text-center`}>{item.unit_label || '—'}</td>
                        <td className={`${cell} text-end whitespace-nowrap`}>{formatPriceNumber(item.unit_price, lang)}</td>
                        <td className={`${cell} text-end whitespace-nowrap font-medium`}>{formatTotalNumber(item.total, lang)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}
