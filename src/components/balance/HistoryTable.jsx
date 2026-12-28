import { usePages } from '../../hooks/usePages'
import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatDate } from '../../lib/format'
import Pager from './Pager'

const COLUMNS = ['common.type', 'common.amount', 'common.description', 'common.date']

const TYPE_STYLES = {
    ORDER_CHARGE:              'bg-red-500/20 text-red-400',
    PAYMENT:                   'bg-green-500/20 text-green-400',
    REVERSAL:                  'bg-yellow-500/20 text-yellow-400',
    CREDIT_APPLY:              'bg-blue-500/20 text-blue-400',
    CREDIT_CONSUMED:           'bg-purple-500/20 text-purple-400',
    REFUND:                    'bg-orange-500/20 text-orange-400',
    CREDIT_PAYOUT:             'bg-orange-500/20 text-orange-400',
    PURCHASE_CHARGE:           'bg-red-500/20 text-red-400',
    PURCHASE_REVERSAL:         'bg-yellow-500/20 text-yellow-400',
    SUPPLIER_PAYMENT:          'bg-green-500/20 text-green-400',
    SUPPLIER_PAYMENT_REVERSAL: 'bg-orange-500/20 text-orange-400',
    SUPPLIER_CREDIT_CONSUMED:  'bg-purple-500/20 text-purple-400',
    SUPPLIER_CREDIT_RESTORED:  'bg-blue-500/20 text-blue-400',
    SUPPLIER_OPENING_CREDIT:   'bg-blue-500/20 text-blue-400',
    SUPPLIER_RETURN:           'bg-teal-500/20 text-teal-400',
    SUPPLIER_REFUND:           'bg-cyan-500/20 text-cyan-400',
    SUPPLIER_REFUND_REVERSAL:  'bg-orange-500/20 text-orange-400',
}

// Every ledger entry of one customer or supplier, newest first. `of` is 'customers' or 'suppliers'.
export default function HistoryTable({ of, id }) {
    const { t, lang } = useTranslation()
    const { data, isLoading, isError, page, lastPage, setPage } =
        usePages([of, id, 'ledger'], `/${of}/${id}/ledger`)

    const entries = data?.history ?? []

    const message = isLoading ? t('common.loadingData')
        : isError && !data ? t('common.historyLoadFailed')
        : entries.length === 0 ? t('customers.balance.noTransactionsYet')
        : null

    return (
        <div className="mb-6">
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-800">
                        <tr>
                            {COLUMNS.map(key => (
                                <th key={key} className="px-4 py-3 text-start text-xs font-medium text-gray-400 uppercase tracking-wider">{t(key)}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                        {entries.map(entry => (
                            <tr key={entry.id} className="hover:bg-gray-800/50 transition-colors">
                                <td className="px-4 py-3">
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${TYPE_STYLES[entry.type] || 'bg-gray-700 text-gray-300'}`}>
                                        {t(`enums.auditType.${entry.type}`)}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-white text-sm">{formatCurrency(entry.amount, lang)}</td>
                                <td className="px-4 py-3 text-gray-400 text-sm">{entry.description || '—'}</td>
                                <td className="px-4 py-3 text-gray-400 text-sm">{formatDate(entry.created_at, lang)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {message && <p className="text-center py-16 text-gray-500">{message}</p>}
            </div>

            <Pager page={page} lastPage={lastPage} onPage={setPage} />
        </div>
    )
}
