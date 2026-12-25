import { useTableSearch } from '../../hooks/useTableSearch'
import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatDate, formatIdentifier } from '../../lib/format'
import Pager from './Pager'
import SearchHeading from './SearchHeading'

const COLUMNS = ['common.invoice', 'common.amount', 'orders.payModal.method', 'common.date']

export default function SupplierPaymentsTable({ payments }) {
    const { t, lang } = useTranslation()
    const { rows, page, lastPage, text, search, setPage } = useTableSearch(payments, payment => payment.amount)

    return (
        <div className="mb-6">
            <SearchHeading title={t('common.payments')} text={text} onSearch={search} placeholder={t('common.searchInvoiceOrAmount')} />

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
                        {rows.map(payment => (
                            <tr key={payment.id} className="hover:bg-gray-800/50 transition-colors">
                                <td className="px-4 py-3 text-gray-400 text-sm font-mono">
                                    {payment.purchase_order_id ? formatIdentifier(payment.invoice_number) : t('suppliers.balance.advancePayment')}
                                </td>
                                <td className="px-4 py-3 text-white text-sm">{formatCurrency(payment.amount, lang)}</td>
                                <td className="px-4 py-3 text-gray-400 text-sm">{t(`enums.paymentMethod.${payment.method}`)}</td>
                                <td className="px-4 py-3 text-gray-400 text-sm">{formatDate(payment.paid_at, lang)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {rows.length === 0 && (
                    <div className="text-center py-16 text-gray-500">
                        {payments.length === 0 ? t('customers.balance.noPaymentsYet') : t('common.noResultsFor', { query: text.trim() })}
                    </div>
                )}
            </div>

            <Pager page={page} lastPage={lastPage} onPage={setPage} />
        </div>
    )
}
