import { useNavigate } from 'react-router-dom'
import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatDate, formatIdentifier } from '../../lib/format'

const COLUMNS = ['suppliers.returns.number', 'common.invoice', 'common.amount', 'suppliers.returns.settledAs', 'common.date']

// Goods sent back to a supplier. Nothing at all when there were none.
export default function SupplierReturnsTable({ returns }) {
    const { t, lang } = useTranslation()
    const navigate = useNavigate()

    if (returns.length === 0) return null

    const settledAs = (ret) => [
        Number(ret.offset_amount) > 0 && t('purchaseOrders.detail.returnOffset', { amount: formatCurrency(ret.offset_amount, lang) }),
        Number(ret.credit_amount) > 0 && t('purchaseOrders.detail.returnCredit', { amount: formatCurrency(ret.credit_amount, lang) }),
        Number(ret.cash_amount) > 0 && t('purchaseOrders.detail.returnCash', { amount: formatCurrency(ret.cash_amount, lang) }),
    ].filter(Boolean).join(' · ')

    return (
        <>
            <h3 className="text-white font-semibold mb-3">{t('suppliers.returns.title')}</h3>
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto mb-6">
                <table className="w-full">
                    <thead className="bg-gray-800">
                        <tr>
                            {COLUMNS.map(key => (
                                <th key={key} className="px-4 py-3 text-start text-xs font-medium text-gray-400 uppercase tracking-wider">{t(key)}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                        {returns.map(ret => (
                            <tr
                                key={ret.id}
                                onClick={() => navigate(`/supplier-returns/${ret.id}`)}
                                className="hover:bg-gray-800/50 transition-colors cursor-pointer"
                            >
                                <td className="px-4 py-3 text-gray-300 text-sm font-mono">{formatIdentifier(ret.return_number)}</td>
                                <td className="px-4 py-3 text-gray-400 text-sm font-mono">{formatIdentifier(ret.invoice_number)}</td>
                                <td className="px-4 py-3 text-white text-sm">{formatCurrency(ret.total_value, lang)}</td>
                                <td className="px-4 py-3 text-gray-400 text-xs">{settledAs(ret)}</td>
                                <td className="px-4 py-3 text-gray-400 text-sm">{formatDate(ret.created_at, lang)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    )
}
