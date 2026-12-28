import { useNavigate } from 'react-router-dom'
import { useTableSearch } from '../../hooks/useTableSearch'
import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatDate, formatIdentifier } from '../../lib/format'
import Pager from './Pager'
import SearchHeading from './SearchHeading'
import UnpaidNote from './UnpaidNote'

const COLUMNS = ['common.invoice', 'common.total', 'orders.list.paidAmount', 'common.remaining', 'common.status', 'common.date']

const KINDS = {
    customers: { title: 'orders.title', empty: 'customers.balance.noOrdersYet', path: '/orders' },
    suppliers: { title: 'purchaseOrders.title', empty: 'suppliers.balance.noPurchaseOrdersYet', path: '/purchase-orders' },
}

// A customer's orders or a supplier's purchase orders. `of` is 'customers' or 'suppliers'.
export default function OrdersTable({ of, orders }) {
    const { t, lang } = useTranslation()
    const navigate = useNavigate()
    const { title, empty, path } = KINDS[of]
    const { rows, page, lastPage, text, search, setPage } = useTableSearch(orders, order => order.total)

    return (
        <div className="mb-6">
            <SearchHeading title={t(title)} text={text} onSearch={search} placeholder={t('common.searchInvoiceOrAmount')} />
            <UnpaidNote of={of} orders={orders} />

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
                        {rows.map(order => (
                            <tr key={order.id}
                                onClick={order.can_view === false ? undefined : () => navigate(`${path}/${order.id}`)}
                                className={order.can_view === false
                                    ? 'cursor-default'
                                    : 'hover:bg-gray-800/50 transition-colors cursor-pointer'}>
                                <td className="px-4 py-3 text-gray-400 text-sm font-mono">{formatIdentifier(order.invoice_number)}</td>
                                <td className="px-4 py-3 text-white text-sm">{formatCurrency(order.total, lang)}</td>
                                <td className="px-4 py-3 text-green-400 text-sm">{formatCurrency(order.total - order.amount_remaining, lang)}</td>
                                <td className="px-4 py-3 text-red-400 text-sm">{formatCurrency(order.amount_remaining, lang)}</td>
                                <td className="px-4 py-3">
                                    <span title={order.unpaid_after_correction ? t('customers.balance.paidBeforeCorrection') : undefined}
                                        className={`px-2 py-1 rounded text-xs font-medium ${
                                        order.status === 'paid'
                                            ? 'bg-green-500/20 text-green-400'
                                            : order.unpaid_after_correction
                                                ? 'bg-yellow-500/20 text-yellow-400'
                                                : 'bg-red-500/20 text-red-400'
                                    }`}>{t(`enums.orderStatus.${order.status}`)}</span>
                                </td>
                                <td className="px-4 py-3 text-gray-400 text-sm">
                                    {order.order_date ? formatDate(order.order_date, lang) : '—'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {rows.length === 0 && (
                    <div className="text-center py-16 text-gray-500">
                        {orders.length === 0 ? t(empty) : t('common.noResultsFor', { query: text.trim() })}
                    </div>
                )}
            </div>

            <Pager page={page} lastPage={lastPage} onPage={setPage} />
        </div>
    )
}
