import { useState } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatDate } from '../../lib/format'
import ReverseSupplierRefundModal from '../ReverseSupplierRefundModal'

const COLUMNS = ['common.amount', 'orders.payModal.method', 'common.notes', 'common.date', 'common.actions']

// Money the supplier paid back out of our credit. A reversed one is left out.
export default function SupplierRefundsTable({ refunds, onChange }) {
    const { t, lang } = useTranslation()
    const [reversing, setReversing] = useState(null)

    const rows = refunds.filter(refund => !refund.reversed_at)

    return (
        <>
            <h3 className="text-white font-semibold mb-3">{t('suppliers.refunds.listTitle')}</h3>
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
                        {rows.map(refund => (
                            <tr key={refund.id}>
                                <td className="px-4 py-3 text-sm text-white">{formatCurrency(refund.amount, lang)}</td>
                                <td className="px-4 py-3 text-gray-400 text-sm">{t(`enums.paymentMethod.${refund.method}`)}</td>
                                <td className="px-4 py-3 text-gray-400 text-sm">{refund.notes || '—'}</td>
                                <td className="px-4 py-3 text-gray-400 text-sm">{formatDate(refund.created_at, lang)}</td>
                                <td className="px-4 py-3 text-sm">
                                    <button
                                        onClick={() => setReversing(refund)}
                                        className="px-3 py-1 bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-medium rounded-lg hover:bg-orange-500/20 transition-colors"
                                    >
                                        {t('suppliers.refunds.reverse')}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {rows.length === 0 && (
                    <div className="text-center py-10 text-gray-500 text-sm">{t('suppliers.refunds.none')}</div>
                )}
            </div>

            {reversing && (
                <ReverseSupplierRefundModal
                    refund={reversing}
                    onClose={() => setReversing(null)}
                    onSuccess={() => { setReversing(null); onChange() }}
                />
            )}
        </>
    )
}
