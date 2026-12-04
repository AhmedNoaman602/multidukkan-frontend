import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatDate, formatIdentifier, formatNumber } from '../../lib/format'
import SupplierReturnPrintButton from './SupplierReturnPrintButton'
import { itemCount, settledParts } from './supplierReturnHelpers'
import useOpenSupplierReturn from './useOpenSupplierReturn'

export default function SupplierReturnRow({ ret }) {
    const { t, lang } = useTranslation()
    const rowProps = useOpenSupplierReturn(ret)

    return (
        <tr
            {...rowProps}
            className="hover:bg-gray-800/50 transition-colors align-top cursor-pointer focus:outline-none focus-visible:bg-gray-800/50"
        >
            <td className="px-4 py-3 text-sm whitespace-nowrap text-white font-mono font-semibold">{formatIdentifier(ret.return_number)}</td>
            <td className="px-4 py-3 text-gray-300 text-sm whitespace-nowrap">{formatDate(ret.return_date, lang)}</td>
            <td className="px-4 py-3 text-gray-300 text-sm font-mono whitespace-nowrap">
                {ret.invoice_number ? formatIdentifier(ret.invoice_number) : '—'}
            </td>
            <td className="px-4 py-3 text-gray-300 text-sm">{ret.supplier?.name || '—'}</td>
            <td className="px-4 py-3 text-gray-300 text-sm">{formatNumber(itemCount(ret))}</td>
            <td className="px-4 py-3 text-white text-sm font-medium whitespace-nowrap">{formatCurrency(ret.total_value, lang)}</td>
            <td className="px-4 py-3 text-sm">
                {settledParts(ret).map(([field, key]) => (
                    <div key={key} className="whitespace-nowrap text-gray-300">
                        <span className="text-gray-500 text-xs">{t(`supplierReturns.totals.${key}`)}:</span>{' '}
                        {formatCurrency(ret[field], lang)}
                    </div>
                ))}
            </td>
            <td className="px-4 py-3 text-gray-400 text-sm">{ret.creator?.name || '—'}</td>
            <td className="px-4 py-3"><SupplierReturnPrintButton ret={ret} /></td>
        </tr>
    )
}
