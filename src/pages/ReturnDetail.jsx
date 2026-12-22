import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import BackButton from '../components/BackButton'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { formatCode, formatCurrency, formatDate, formatIdentifier, formatNumber, formatPriceNumber, formatTotalNumber } from '../lib/format'

// One return: what came back, line by line, and how it was settled.
export default function ReturnDetail() {
    const { id } = useParams()
    const { t, lang } = useTranslation()
    const { showToast } = useToast()

    const { data: ret, isLoading, isError } = useQuery({
        queryKey: ['returns', id],
        queryFn: () => api.get(`/returns/${id}`).then(res => res.data.data),
    })

    useEffect(() => {
        if (isError) showToast(t('returns.slip.loadFailed'), 'error')
    }, [isError, showToast, t])

    if (isLoading) return <LoadingSpinner />
    if (!ret) return null

    const settlement = [
        ...(ret.offsets ?? []).map(offset => ({
            key:    `offset-${offset.invoice_number}`,
            label:  t('returns.slip.offInvoice', { number: formatIdentifier(offset.invoice_number) }),
            amount: offset.amount,
        })),
        Number(ret.credit_amount) > 0 && { key: 'credit', label: t('returns.totals.credit'), amount: ret.credit_amount },
        Number(ret.cash_amount) > 0 && { key: 'cash', label: t('returns.totals.cash'), amount: ret.cash_amount },
    ].filter(Boolean)
    const label = 'text-gray-400 text-xs uppercase tracking-wider mb-1'
    const th = 'text-start text-xs text-gray-400 uppercase tracking-wider pb-3 pe-4'

    return (
        <div className="max-w-4xl">
            <div className="flex items-center justify-between mb-6">
                <BackButton label={t('returns.title')} to="/returns" />
                <button
                    onClick={() => window.open(`/returns/${id}/slip`, '_blank')}
                    className="px-4 py-2 bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-medium rounded-lg hover:bg-green-500/20 transition-colors"
                >
                    {t('returns.slip.button')}
                </button>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <p className={label}>{t('returns.detail.title')}</p>
                        <p className="text-white text-2xl font-bold font-mono">{formatIdentifier(ret.return_number)}</p>
                    </div>
                    {ret.status === 'reversed' && (
                        <span className="px-3 py-1 rounded-lg text-sm font-medium bg-gray-500/20 text-gray-400">{t('returns.reversed')}</span>
                    )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
                    <div>
                        <p className={label}>{t('common.date')}</p>
                        <p className="text-white text-sm">{formatDate(ret.return_date, lang)}</p>
                        {ret.creator && <p className="text-gray-400 text-xs mt-0.5">{ret.creator.name}</p>}
                    </div>
                    <div>
                        <p className={label}>{t('returns.slip.fromInvoice')}</p>
                        {ret.order ? (
                            <Link to={`/orders/${ret.order.id}`} className="text-blue-400 hover:text-blue-300 text-sm font-mono">
                                {formatIdentifier(ret.order.invoice_number)}
                            </Link>
                        ) : <p className="text-white text-sm">—</p>}
                        {ret.order?.order_date && <p className="text-gray-400 text-xs mt-0.5">{formatDate(ret.order.order_date, lang)}</p>}
                    </div>
                    <div>
                        <p className={label}>{t('common.customer')}</p>
                        <p className="text-white text-sm font-medium">{ret.customer?.name || '—'}</p>
                        {ret.customer?.phone && <p className="text-gray-400 text-sm">{formatCode(ret.customer.phone)}</p>}
                    </div>
                    <div>
                        <p className={label}>{t('common.store')}</p>
                        <p className="text-white text-sm">{ret.store?.name || '—'}</p>
                    </div>
                </div>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
                <h3 className="text-white font-semibold mb-4">{t('returns.detail.items')}</h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-800">
                                {['common.product', 'common.quantity', 'orders.unitPrice', 'returns.columns.value'].map(key => (
                                    <th key={key} className={th}>{t(key)}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {ret.items.map(item => (
                                <tr key={item.id}>
                                    <td className="py-3 pe-4 text-white text-sm">{item.product_name}</td>
                                    <td className="py-3 pe-4 text-gray-300 text-sm whitespace-nowrap">
                                        {formatNumber(item.quantity)}
                                        {item.unit_name && <span className="ms-1 text-xs text-gray-500">{item.unit_name}</span>}
                                    </td>
                                    <td className="py-3 pe-4 text-gray-300 text-sm whitespace-nowrap">
                                        {formatPriceNumber(Number(item.line_value) / item.quantity, lang)}
                                    </td>
                                    <td className="py-3 text-white text-sm font-medium whitespace-nowrap">{formatTotalNumber(item.line_value, lang)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="flex justify-end mt-4 pt-4 border-t border-gray-800">
                    <div className="flex justify-between gap-8 text-white font-semibold">
                        <span>{t('returns.slip.total')}</span>
                        <span>{formatCurrency(ret.total_value, lang)}</span>
                    </div>
                </div>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
                <h3 className="text-white font-semibold mb-4">{t('returns.detail.settlement')}</h3>
                <div className="space-y-2">
                    {settlement.map(row => (
                        <div key={row.key} className="flex justify-between gap-4 text-sm">
                            <span className="text-gray-400">{row.label}</span>
                            <span className="text-white font-medium whitespace-nowrap">{formatCurrency(row.amount, lang)}</span>
                        </div>
                    ))}
                </div>
            </div>

            {ret.notes && (
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
                    <p className={label}>{t('returns.detail.notes')}</p>
                    <p className="text-white text-sm whitespace-pre-line">{ret.notes}</p>
                </div>
            )}
        </div>
    )
}
