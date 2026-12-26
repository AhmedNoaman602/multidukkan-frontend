import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import BackButton from '../components/BackButton'
import SupplierReturnModal from '../components/SupplierReturnModal'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { formatCode, formatCurrency, formatDate, formatIdentifier, formatNumber, formatPriceNumber, formatTotalNumber } from '../lib/format'

export default function PurchaseOrderDetail() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [cancelling, setCancelling] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)
    const [showReturn, setShowReturn] = useState(false)
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const { t, lang } = useTranslation()
    const { showToast } = useToast()
    const queryClient = useQueryClient()

    const handleReturned = (supplierReturn) => {
        setShowReturn(false)
        showToast(t('purchaseOrders.returnModal.done', { number: formatIdentifier(supplierReturn.return_number) }), 'success')
        queryClient.invalidateQueries({ queryKey: ['purchase-orders', id] })
        queryClient.invalidateQueries({ queryKey: ['suppliers'] })
    }

    const { data: order, isLoading, isError } = useQuery({
        queryKey: ['purchase-orders', id],
        queryFn: () => api.get(`/purchase-orders/${id}`).then(res => res.data.data),
    })

    const handleCancel = async () => {
        setCancelling(true)
        try {
            await api.delete(`/purchase-orders/${id}`)
            navigate('/purchase-orders')
        } catch (err) {
            showToast(err.response?.data?.message || t('purchaseOrders.detail.cancelFailed'), 'error')
            setShowConfirm(false)
        } finally {
            setCancelling(false)
        }
    }

    if (isLoading) return <LoadingSpinner />
    if (isError && !order) return <p className="text-red-400">{t('purchaseOrders.detail.loadFailed')}</p>

    const returns = order.returns ?? []
    const hasReturns = returns.length > 0
    const fullyReturned = order.items.every(item => (item.returned_quantity ?? 0) >= item.quantity)
    const isAdmin = user.role === 'tenant_admin'

    return (
        <div className="max-w-4xl">
            {/* Back + actions */}
            <div className="flex items-center justify-between mb-6">
                <BackButton label={t('common.back')}/>
                <div className="flex gap-2">
                    <button
                        onClick={() => window.open(`/purchase-orders/${id}/invoice`, '_blank')}
                        className="px-4 py-2 bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-medium rounded-lg hover:bg-green-500/20 transition-colors"
                    >
                        🖨️ {t('common.invoice')}
                    </button>
                    {isAdmin && (
                        <button
                            onClick={() => setShowReturn(true)}
                            disabled={fullyReturned}
                            className="px-4 py-2 bg-teal-500/10 border border-teal-500/20 text-teal-400 text-sm font-medium rounded-lg hover:bg-teal-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                            ↩ {t('purchaseOrders.returnModal.open')}
                        </button>
                    )}
                    {isAdmin && (
                        <button
                            onClick={() => setShowConfirm(true)}
                            disabled={hasReturns}
                            className="px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium rounded-lg hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                            {t('purchaseOrders.detail.cancelOrder')}
                        </button>
                    )}
                </div>
            </div>

            {isAdmin && (fullyReturned || hasReturns) && (
                <div className="text-end text-xs text-gray-400 -mt-4 mb-6 space-y-0.5">
                    {fullyReturned && <p>{t('purchaseOrders.detail.allReturned')}</p>}
                    {hasReturns && <p>{t('purchaseOrders.detail.cancelBlockedByReturns')}</p>}
                </div>
            )}

            {/* Order header */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">{t('common.invoice')}</p>
                        <p className="text-white text-2xl font-bold font-mono">{formatIdentifier(order.invoice_number)}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                        order.status === 'paid'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-red-500/20 text-red-400'
                    }`}>
                        {t(`enums.orderStatus.${order.status}`)}
                    </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
                    <div>
                        <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">{t('common.supplier')}</p>
                        <p className="text-white text-sm font-medium">{order.supplier_name}</p>
                        {order.supplier_phone && (
                            <p className="text-gray-400 text-sm">{formatCode(order.supplier_phone)}</p>
                        )}
                    </div>
                    <div>
                        <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">{t('common.date')}</p>
                        <p className="text-white text-sm">
                            {formatDate(order.order_date, lang)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Items */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
                <h3 className="text-white font-semibold mb-4">{t('purchaseOrders.detail.orderItems')}</h3>
                <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-gray-800">
                            {['common.product', 'common.quantity', 'common.warehouse', 'orders.unitPrice', 'common.total'].map(key => (
                                <th key={key} className="text-start text-xs text-gray-400 uppercase tracking-wider pb-3">
                                    {t(key)}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                        {order.items.map((item, index) => (
                            <tr key={index}>
                                <td className="py-3 text-white text-sm">{item.product_name}</td>
                                <td className="py-3 text-gray-400 text-sm">
                                    {formatNumber(item.quantity)}
                                    {item.unit_label && (
                                        <span className={`ms-1 text-xs ${item.unit_type !== 'base' ? 'text-blue-400' : 'text-gray-500'}`}>{item.unit_label}</span>
                                    )}
                                    {item.returned_quantity > 0 && (
                                        <span className="ms-2 px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-400 text-xs">
                                            {t('orders.detail.returnedCount', { count: formatNumber(item.returned_quantity) })}
                                        </span>
                                    )}
                                </td>
                                <td className="py-3 text-gray-400 text-sm">{item.warehouse_name ?? '—'}</td>
                                <td className="py-3 text-gray-400 text-sm">{formatPriceNumber(item.unit_price, lang)}</td>
                                <td className="py-3 text-white text-sm font-medium">{formatTotalNumber(item.total, lang)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                </div>

                {/* Totals */}
                <div className="flex justify-end mt-4">
                    <div className="w-56 space-y-2 border-t border-gray-800 pt-4">
                        <div className="flex justify-between text-sm text-gray-400">
                            <span>{t('orders.subtotal')}</span>
                            <span>{formatCurrency(order.subtotal, lang)}</span>
                        </div>
                        <div className="flex justify-between text-base font-bold text-white border-t border-gray-800 pt-2">
                            <span>{t('common.total')}</span>
                            <span>{formatCurrency(order.total, lang)}</span>
                        </div>
                        {order.status === 'unpaid' && order.amount_remaining > 0 && (
                            <div className="flex justify-between text-sm text-red-400">
                                <span>{t('orders.detail.amountDue')}</span>
                                <span>{formatCurrency(order.amount_remaining, lang)}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {hasReturns && (
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
                    <h3 className="text-white font-semibold mb-4">{t('purchaseOrders.detail.returns')}</h3>
                    <div className="divide-y divide-gray-800">
                        {returns.map(ret => (
                            <div key={ret.id} className="py-3 flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <Link to={`/supplier-returns/${ret.id}`} className="text-blue-400 hover:text-blue-300 text-sm font-mono">
                                        {formatIdentifier(ret.return_number)}
                                    </Link>
                                    <p className="text-gray-500 text-xs mt-0.5">{formatDate(ret.created_at, lang)}</p>
                                </div>
                                <div className="text-end">
                                    <p className="text-white text-sm font-medium">{formatCurrency(ret.total_value, lang)}</p>
                                    <p className="text-gray-400 text-xs mt-0.5">
                                        {[
                                            Number(ret.offset_amount) > 0 && t('purchaseOrders.detail.returnOffset', { amount: formatCurrency(ret.offset_amount, lang) }),
                                            Number(ret.credit_amount) > 0 && t('purchaseOrders.detail.returnCredit', { amount: formatCurrency(ret.credit_amount, lang) }),
                                            Number(ret.cash_amount) > 0 && t('purchaseOrders.detail.returnCash', { amount: formatCurrency(ret.cash_amount, lang) }),
                                        ].filter(Boolean).join(' · ')}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Notes */}
            {order.notes && (
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
                    <p className="text-gray-400 text-xs uppercase tracking-wider mb-2">{t('common.notes')}</p>
                    <p className="text-white text-sm">{order.notes}</p>
                </div>
            )}

            {showReturn && (
                <SupplierReturnModal order={order} onClose={() => setShowReturn(false)} onReturned={handleReturned} />
            )}

            {/* Cancel confirm modal */}
            {showConfirm && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
                    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 max-w-sm w-full mx-4">
                        <h3 className="text-white font-semibold mb-2">{t('purchaseOrders.detail.cancelConfirmTitle')}</h3>
                        <p className="text-gray-400 text-sm mb-6">
                            {t('purchaseOrders.detail.cancelConfirmWarning')}
                        </p>
                        <div className="flex justify-end gap-2">
                            <button
                                onClick={() => setShowConfirm(false)}
                                className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
                            >
                                {t('purchaseOrders.detail.keepOrder')}
                            </button>
                            <button
                                onClick={handleCancel}
                                disabled={cancelling}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                            >
                                {cancelling ? t('purchaseOrders.detail.cancelling') : t('purchaseOrders.detail.yesCancel')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}