import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatDate, formatIdentifier, formatNumber } from '../../lib/format'
import SupplierReturnPrintButton from './SupplierReturnPrintButton'
import { itemCount, settledParts } from './supplierReturnHelpers'
import useOpenSupplierReturn from './useOpenSupplierReturn'

export default function SupplierReturnCard({ ret }) {
    const { t, lang } = useTranslation()
    const rowProps = useOpenSupplierReturn(ret)

    return (
        <div
            {...rowProps}
            className="bg-gray-900 border border-gray-800 rounded-xl p-4 cursor-pointer hover:border-gray-700 focus:outline-none focus-visible:border-blue-500 transition-colors"
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-white font-mono font-semibold">{formatIdentifier(ret.return_number)}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{formatDate(ret.return_date, lang)}</p>
                </div>
                <p className="text-white font-semibold whitespace-nowrap">{formatCurrency(ret.total_value, lang)}</p>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-800 grid grid-cols-2 gap-2 text-sm">
                <div>
                    <p className="text-gray-500 text-xs">{t('supplierReturns.columns.purchaseOrder')}</p>
                    <p className="text-gray-300 font-mono">{ret.invoice_number ? formatIdentifier(ret.invoice_number) : '—'}</p>
                </div>
                <div>
                    <p className="text-gray-500 text-xs">{t('common.supplier')}</p>
                    <p className="text-gray-300 truncate">{ret.supplier?.name || '—'}</p>
                </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
                {settledParts(ret).map(([field, key]) => (
                    <span key={key} className="px-2 py-1 rounded bg-gray-800 text-gray-300 text-xs">
                        {t(`supplierReturns.totals.${key}`)}: {formatCurrency(ret[field], lang)}
                    </span>
                ))}
            </div>
            <div className="flex items-center justify-between gap-3 mt-3">
                <p className="text-gray-500 text-xs">
                    {t('returns.itemsCount', { count: formatNumber(itemCount(ret)) })} · {ret.creator?.name || '—'}
                </p>
                <SupplierReturnPrintButton ret={ret} />
            </div>
        </div>
    )
}
