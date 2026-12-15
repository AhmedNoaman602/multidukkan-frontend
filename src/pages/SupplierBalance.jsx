import { useState, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import BackButton from '../components/BackButton'
import ProductSearchInput from '../components/ProductSearchInput'
import Modal from '../components/Modal'
import NewProductModal from '../components/NewProductModal'
import ReverseSupplierPaymentModal from '../components/ReverseSupplierPaymentModal'
import SupplierRefundModal from '../components/SupplierRefundModal'
import ReverseSupplierRefundModal from '../components/ReverseSupplierRefundModal'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { formatCurrency, formatDate, formatIdentifier, formatNumber, formatPrice } from '../lib/format'
import { priceText } from '../lib/money'
import NumberInput from '../components/NumberInput'
import { reportInvalidNumberInput } from '../lib/number'

const PAYMENT_METHODS = ['cash', 'bank_transfer', 'instapay', 'vodafone_cash', 'orange_cash', 'check']

export default function SupplierBalance() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { showToast } = useToast()
    const { t, lang } = useTranslation()
    const [attachModal, setAttachModal] = useState(false)
    const [editModal, setEditModal] = useState(false)
    const [selectedProduct, setSelectedProduct] = useState(null)
    const [cart, setCart] = useState([])
    const [pivotForm, setPivotForm] = useState({ cost_price: '', is_preferred: false, notes: '' })
    const [detaching, setDetaching] = useState(null)
    const [reverseModal, setReverseModal] = useState(false)
    const [saving, setSaving] = useState(false)
    const [paymentModal, setPaymentModal] = useState(false)
    const [payForm, setPayForm] = useState({ amount: '', method: 'cash', purchase_order_id: '' })
    const [refundModal, setRefundModal] = useState(false)
    const [reversingRefund, setReversingRefund] = useState(null)
    const [creatingProduct, setCreatingProduct] = useState(false)
    const queryClient = useQueryClient()

    const { data: bundle, isLoading, isError } = useQuery({
        queryKey: ['suppliers', id, 'balance'],
        queryFn: () => Promise.all([
            api.get(`/suppliers/${id}/summary`),
            api.get('/products?per_page=all'),
        ]).then(([res, productRes]) => {
            const d = res.data
            return {
                balance: {
                    balance: d.balance,
                    available_credit: d.available_credit ?? 0,
                    supplier_name: d.supplier_name,
                },
                returns: d.returns || [],
                refunds: d.refunds || [],
                history: d.history,
                purchaseOrders: d.purchase_orders,
                attachedProducts: d.products,
                payments: d.payments || [],
                allProducts: productRes.data.data || [],
            }
        }),
    })

    const invalidateBalance = () => queryClient.invalidateQueries({ queryKey: ['suppliers', id, 'balance'] })

    useEffect(() => {
        if (isError) showToast(t('suppliers.balance.loadFailed'), 'error')
    }, [isError, showToast, t])

    const handlePayment = async (e) => {
        e.preventDefault()
        setSaving(true)
        try {
            await api.post('/supplier-payments', {
                supplier_id: parseInt(id),
                amount: parseFloat(payForm.amount),
                method: payForm.method,
                ...(payForm.purchase_order_id && {
                    purchase_order_id: parseInt(payForm.purchase_order_id)
                }),
            })
            showToast(t('suppliers.balance.paymentAdded'), 'success')
            setPaymentModal(false)
            setPayForm({ amount: '', method: 'cash', purchase_order_id: '' })
            invalidateBalance()
        } catch (err) {
            showToast(err.response?.data?.message || t('suppliers.balance.paymentFailed'), 'error')
        } finally {
            setSaving(false)
        }
    }

const handleBulkAttach = async () => {
    if (reportInvalidNumberInput()) return
    if (cart.length === 0) return
    setSaving(true)
    try {
        await api.post(`/suppliers/${id}/products/bulk`, {
            products: cart.map(p => ({
                product_id: p.id,
                ...(p.cost_price !== '' && p.cost_price !== null && { cost_price: p.cost_price }),
                ...(p.notes !== '' && p.notes !== null && { notes: p.notes }),
                is_preferred: p.is_preferred,
            }))
        })
        showToast(t('suppliers.balance.bulkLinked', { count: cart.length }), 'success')
        setAttachModal(false)
        setCart([])
        invalidateBalance()
    } catch (err) {
        showToast(err.response?.data?.message || t('suppliers.balance.bulkAttachFailed'), 'error')
    } finally {
        setSaving(false)
    }
}

const handleEdit = async () => {
    if (reportInvalidNumberInput()) return
    if (!selectedProduct) return
    setSaving(true)
    try {
        await api.put(`/suppliers/${id}/products/${selectedProduct.id}`, pivotForm)
        showToast(t('suppliers.balance.productUpdated'), 'success')
        setEditModal(false)
        invalidateBalance()
    } catch (err) {
        showToast(err.response?.data?.message || t('suppliers.balance.editFailed'), 'error')
    } finally {
        setSaving(false)
    }
}

const handleDetach = async (productId) => {
    if (!confirm(t('suppliers.balance.detachConfirm'))) return
    setDetaching(productId)
    try {
        await api.delete(`/suppliers/${id}/products/${productId}`)
        showToast(t('suppliers.balance.productDetached'), 'success')
        invalidateBalance()
    } catch (err) {
        showToast(err.response?.data?.message || t('suppliers.balance.detachFailed'), 'error')
    } finally {
        setDetaching(null)
    }
}
const addToCart = (product) => {
    if (cart.find(p => p.id === product.id)) {
        showToast(t('suppliers.balance.alreadySelected'), 'error')
        return
    }
     if (attachedProducts.find(p => p.id === product.id)) {
        showToast(t('suppliers.balance.alreadyLinked'), 'error')
        return
    }
    setCart(c => [...c, {
        id: product.id,
        name: product.name,
        unit: product.unit,
        cost_price: priceText(product.cost_price),
        is_preferred: false,
        notes: ''
    }])
}

const removeFromCart = (productId) => {
    setCart(c => c.filter(p => p.id !== productId))
}

const updateCartItem = (productId, field, value) => {
    setCart(c => c.map(p => p.id === productId ? { ...p, [field]: value } : p))
}



    if (isLoading) return <LoadingSpinner />
    if (isError || !bundle) return null
    const { balance, history, purchaseOrders, attachedProducts, payments, allProducts, returns, refunds } = bundle
    const availableCredit = Number(balance.available_credit)
    const isOwed = balance.balance > 0
    const isOverpaid = balance.balance < 0

    const typeStyles = {
        PURCHASE_CHARGE: 'bg-red-500/20 text-red-400',
        PURCHASE_REVERSAL: 'bg-yellow-500/20 text-yellow-400',
        SUPPLIER_PAYMENT: 'bg-green-500/20 text-green-400',
        SUPPLIER_PAYMENT_REVERSAL: 'bg-orange-500/20 text-orange-400',
        SUPPLIER_CREDIT_CONSUMED: 'bg-purple-500/20 text-purple-400',
        SUPPLIER_CREDIT_RESTORED: 'bg-blue-500/20 text-blue-400',
        SUPPLIER_RETURN: 'bg-teal-500/20 text-teal-400',
        SUPPLIER_REFUND: 'bg-cyan-500/20 text-cyan-400',
        SUPPLIER_REFUND_REVERSAL: 'bg-orange-500/20 text-orange-400',
    }

    const unpaidOrders = purchaseOrders.
    filter(o => o.status === 'unpaid')
    .sort((a, b) => a.id - b.id)

    // Credit-paid rows are undone by cancelling their purchase order, and return offsets belong
    // to their return: neither is reversed by hand.
    const reversiblePayments = payments.filter(p => p.method !== 'credit' && p.method !== 'return_offset')

    const ordersWithPayments = purchaseOrders.filter(o =>
        reversiblePayments.some(p => p.purchase_order_id === o.id)
    )

    if (reversiblePayments.some(p => p.purchase_order_id === null)) {
        ordersWithPayments.push({
            id: 0,
            invoice_number: t('suppliers.balance.advancePayment'),
            total: reversiblePayments.filter(p => p.purchase_order_id === null).reduce((sum, p) => sum + Number(p.amount), 0),
        })
    }

    return (
        <div className="max-w-4xl">
            <div className="flex justify-between items-center mb-4">
                <BackButton label={t('suppliers.create.backToSuppliers')} to="/suppliers" />
                <h2 className="text-2xl font-bold text-white">{balance.supplier_name}</h2>
            </div>

            {/* Balance card */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-gray-400 text-sm mb-1">{t('customers.balance.currentBalance')}</p>
                        <p className={`text-4xl font-bold ${isOwed ? 'text-red-400' : isOverpaid ? 'text-yellow-400' : 'text-gray-400'}`}>
                            {formatCurrency(Math.abs(balance.balance), lang)}
                        </p>
                        <p className={`text-sm mt-1 ${isOwed ? 'text-red-400' : isOverpaid ? 'text-yellow-400' : 'text-green-400'}`}>
                            {isOwed ? t('suppliers.balance.statusOwed') : isOverpaid ? t('suppliers.balance.statusOverpaid') : t('customers.balance.statusSettled')}
                        </p>
                    </div>
                  <div className="flex flex-col items-end gap-1">
    <div className="flex gap-2">
        <button
            onClick={() => navigate(`/suppliers/${id}/statement`)}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
            {t('suppliers.statement.open')}
        </button>
        <button
            onClick={() => setReverseModal(true)}
            disabled={reversiblePayments.length === 0}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
        >
            {t('suppliers.balance.reversePayment')}
        </button>
        <button
            onClick={() => setRefundModal(true)}
            disabled={availableCredit <= 0}
            title={availableCredit <= 0 ? t('suppliers.refunds.noCredit') : undefined}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
        >
            {t('suppliers.refunds.open')}
        </button>
        <button
            onClick={() => setPaymentModal(true)}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
        >
            {t('suppliers.balance.payToSupplier')}
        </button>
    </div>
</div>
                </div>
            </div>

            {/* Products & Stock */}
<div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto mb-6">
    <div className="px-4 py-3 border-b border-gray-800 flex items-center justify-between">
        <h3 className="text-white font-semibold">
            {t('products.title')}
            <span className="ms-2 text-sm font-normal text-gray-400">
                ({attachedProducts.length})
            </span>
        </h3>
        <div className="flex items-center gap-2">
            <button
                onClick={() => setCreatingProduct(true)}
                className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 text-sm rounded-lg transition-colors"
            >
                {t('suppliers.balance.newProduct')}
            </button>
            <button
                onClick={() => {
                    setPivotForm({ cost_price: '', is_preferred: false, notes: '' })
                    setCart([])
                    setSelectedProduct(null)
                    setAttachModal(true)
                }}
                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded-lg transition-colors"
            >
                {t('products.addProduct')}
            </button>
        </div>
    </div>
    {creatingProduct && (
        <NewProductModal
            initialSuppliers={[{ id: Number(id), name: balance.supplier_name }]}
            onClose={() => setCreatingProduct(false)}
            onCreated={() => setCreatingProduct(false)}
        />
    )}
    {attachedProducts.length > 0 ? (
        <table className="w-full">
            <thead className="bg-gray-800">
                <tr>
                    {['common.product', 'suppliers.balance.supplierCost', 'products.detail.lastPurchasePrice', 'products.detail.lastPurchase', 'products.detail.preferred', 'common.actions'].map(key => (
                        <th key={key} className="px-4 py-3 text-start text-xs font-medium text-gray-400 uppercase tracking-wider">
                            {t(key)}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
                {attachedProducts.map(product => (
                    <tr key={product.id} className="hover:bg-gray-800/50 transition-colors">
                        <td className="px-4 py-3 text-white text-sm font-medium">{product.name}</td>
                        <td className="px-4 py-3 text-white text-sm">
                          {(product.cost_price ?? product.last_purchase_price)
                            ? <>{formatPrice(product.cost_price ?? product.last_purchase_price, lang)} <span className="text-gray-500 text-xs">{t('purchaseOrders.create.pricePerUnit', { unit: product.unit })}</span></>
                            : '—'}
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-sm">
                             {product.last_purchase_price
                                ? <>{formatPrice(product.last_purchase_price, lang)} <span className="text-gray-500 text-xs">{t('purchaseOrders.create.pricePerUnit', { unit: product.unit })}</span></>
                                : '—'}
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-sm">
                            {product.last_purchased_at
                                ? formatDate(product.last_purchased_at, lang)
                                : '—'}
                        </td>
                        <td className="px-4 py-3 text-sm">
                            {product.is_preferred
                                ? <span className="text-yellow-400">{t('suppliers.balance.preferredBadge')}</span>
                                : <span className="text-gray-600">—</span>
                            }
                        </td>
                        <td className="px-4 py-3 flex gap-2">
                            <button
                                onClick={() => {
                                    setSelectedProduct(product)
                                    setPivotForm({
                                        cost_price: priceText(product.cost_price),
                                        is_preferred: product.is_preferred ?? false,
                                        notes: product.notes ?? ''
                                    })
                                    setEditModal(true)
                                }}
                                className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium rounded-lg hover:bg-blue-500/20 transition-colors"
                            >
                                {t('common.edit')}
                            </button>
                            <button
                                onClick={() => handleDetach(product.id)}
                                disabled={detaching === product.id}
                                className="px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium rounded-lg hover:bg-red-500/20 transition-colors"
                            >
                                {detaching === product.id ? '...' : t('suppliers.balance.remove')}
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    ) : (
        <div className="text-center py-10 text-gray-500 text-sm">
            {t('suppliers.balance.noProductsLinked')}
        </div>
    )}
</div>

            {/* Purchase Orders */}
            <h3 className="text-white font-semibold mb-4">{t('purchaseOrders.title')}</h3>
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto mb-6">
                <table className="w-full">
                    <thead className="bg-gray-800">
                        <tr>
                            {['common.invoice', 'common.total', 'orders.list.paidAmount', 'common.remaining', 'common.status', 'common.date'].map(key => (
                                <th key={key} className="px-4 py-3 text-start text-xs font-medium text-gray-400 uppercase tracking-wider">
                                    {t(key)}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                        {purchaseOrders.map(order => {
                            const paid = order.total - order.amount_remaining
                            return (
                                <tr
                                    key={order.id}
                                    onClick={() => navigate(`/purchase-orders/${order.id}`)}
                                    className="hover:bg-gray-800/50 transition-colors cursor-pointer"
                                >
                                    <td className="px-4 py-3 text-gray-400 text-sm font-mono">
                                        {formatIdentifier(order.invoice_number)}
                                    </td>
                                    <td className="px-4 py-3 text-white text-sm">{formatCurrency(order.total, lang)}</td>
                                    <td className="px-4 py-3 text-green-400 text-sm">{formatCurrency(paid, lang)}</td>
                                    <td className="px-4 py-3 text-red-400 text-sm">{formatCurrency(order.amount_remaining, lang)}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                                            order.status === 'paid'
                                                ? 'bg-green-500/20 text-green-400'
                                                : 'bg-red-500/20 text-red-400'
                                        }`}>
                                            {t(`enums.orderStatus.${order.status}`)}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-gray-400 text-sm">
                                        {formatDate(order.order_date, lang)}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
                {purchaseOrders.length === 0 && (
                    <div className="text-center py-16 text-gray-500">{t('suppliers.balance.noPurchaseOrdersYet')}</div>
                )}
            </div>

            {/* Payments */}
            <h3 className="text-white font-semibold mb-3">{t('common.payments')}</h3>
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto mb-6">
                <table className="w-full">
                    <thead className="bg-gray-800">
                        <tr>
                            {['common.invoice', 'common.amount', 'orders.payModal.method', 'common.date'].map(key => (
                                <th key={key} className="px-4 py-3 text-start text-xs font-medium text-gray-400 uppercase tracking-wider">{t(key)}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                        {payments.map(p => (
                            <tr key={p.id}
                                className="hover:bg-gray-800/50 transition-colors">
                                <td className="px-4 py-3 text-gray-400 text-sm font-mono">
                                    {p.purchase_order_id ? formatIdentifier(p.invoice_number) : t('suppliers.balance.advancePayment')}
                                </td>
                                <td className="px-4 py-3 text-white text-sm">{formatCurrency(p.amount, lang)}</td>
                                <td className="px-4 py-3 text-gray-400 text-sm">{t(`enums.paymentMethod.${p.method}`)}</td>
                                <td className="px-4 py-3 text-gray-400 text-sm">
                                    {formatDate(p.paid_at, lang)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {payments.length === 0 && (
                    <div className="text-center py-16 text-gray-500">{t('customers.balance.noPaymentsYet')}</div>
                )}
            </div>

            {/* Returns to this supplier */}
            {returns.length > 0 && (
                <>
                    <h3 className="text-white font-semibold mb-3">{t('suppliers.returns.title')}</h3>
                    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto mb-6">
                        <table className="w-full">
                            <thead className="bg-gray-800">
                                <tr>
                                    {['suppliers.returns.number', 'common.invoice', 'common.amount', 'suppliers.returns.settledAs', 'common.date'].map(key => (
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
                                        <td className="px-4 py-3 text-gray-400 text-xs">
                                            {[
                                                Number(ret.offset_amount) > 0 && t('purchaseOrders.detail.returnOffset', { amount: formatCurrency(ret.offset_amount, lang) }),
                                                Number(ret.credit_amount) > 0 && t('purchaseOrders.detail.returnCredit', { amount: formatCurrency(ret.credit_amount, lang) }),
                                                Number(ret.cash_amount) > 0 && t('purchaseOrders.detail.returnCash', { amount: formatCurrency(ret.cash_amount, lang) }),
                                            ].filter(Boolean).join(' · ')}
                                        </td>
                                        <td className="px-4 py-3 text-gray-400 text-sm">{formatDate(ret.created_at, lang)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {/* Money the supplier paid back */}
                <>
                    <h3 className="text-white font-semibold mb-3">{t('suppliers.refunds.listTitle')}</h3>
                    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto mb-6">
                        <table className="w-full">
                            <thead className="bg-gray-800">
                                <tr>
                                    {['common.amount', 'orders.payModal.method', 'common.notes', 'common.date', 'common.actions'].map(key => (
                                        <th key={key} className="px-4 py-3 text-start text-xs font-medium text-gray-400 uppercase tracking-wider">{t(key)}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {refunds.filter(refund => !refund.reversed_at).map(refund => {
                                    const reversed = !!refund.reversed_at
                                    return (
                                        <tr key={refund.id}>
                                            <td className={`px-4 py-3 text-sm ${reversed ? 'text-gray-500 line-through' : 'text-white'}`}>
                                                {formatCurrency(refund.amount, lang)}
                                            </td>
                                            <td className="px-4 py-3 text-gray-400 text-sm">{t(`enums.paymentMethod.${refund.method}`)}</td>
                                            <td className="px-4 py-3 text-gray-400 text-sm">{refund.notes || '—'}</td>
                                            <td className="px-4 py-3 text-gray-400 text-sm">{formatDate(refund.created_at, lang)}</td>
                                            <td className="px-4 py-3 text-sm">
                                                {reversed ? (
                                                    <span className="text-orange-400 text-xs">
                                                        {t('suppliers.refunds.reversedOn', { date: formatDate(refund.reversed_at, lang), reason: refund.reversal_reason })}
                                                    </span>
                                                ) : (
                                                    <button
                                                        onClick={() => setReversingRefund(refund)}
                                                        className="px-3 py-1 bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-medium rounded-lg hover:bg-orange-500/20 transition-colors"
                                                    >
                                                        {t('suppliers.refunds.reverse')}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                        {!refunds.some(refund => !refund.reversed_at) && (
                            <div className="text-center py-10 text-gray-500 text-sm">{t('suppliers.refunds.none')}</div>
                        )}
                    </div>
                </>

            {/* Transaction History */}
            <h3 className="text-white font-semibold mb-4">{t('common.transactionHistory')}</h3>
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-800">
                        <tr>
                            {['common.type', 'common.amount', 'common.description', 'common.date'].map(key => (
                                <th key={key} className="px-4 py-3 text-start text-xs font-medium text-gray-400 uppercase tracking-wider">
                                    {t(key)}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                        {history && history.map((entry, index) => (
                            <tr key={index} className="hover:bg-gray-800/50 transition-colors">
                                <td className="px-4 py-3">
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${typeStyles[entry.type] || 'bg-gray-700 text-gray-300'}`}>
                                        {t(`enums.auditType.${entry.type}`)}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-white text-sm">{formatCurrency(entry.amount, lang)}</td>
                                <td className="px-4 py-3 text-gray-400 text-sm">{entry.description || '—'}</td>
                                <td className="px-4 py-3 text-gray-400 text-sm">
                                    {formatDate(entry.created_at, lang)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {(!history || history.length === 0) && (
                    <div className="text-center py-16 text-gray-500">{t('customers.balance.noTransactionsYet')}</div>
                )}
            </div>

            {refundModal && (
                <SupplierRefundModal
                    supplierId={id}
                    availableCredit={availableCredit}
                    onClose={() => setRefundModal(false)}
                    onSuccess={() => { setRefundModal(false); invalidateBalance() }}
                />
            )}

            {reversingRefund && (
                <ReverseSupplierRefundModal
                    refund={reversingRefund}
                    onClose={() => setReversingRefund(null)}
                    onSuccess={() => { setReversingRefund(null); invalidateBalance() }}
                />
            )}

            <ReverseSupplierPaymentModal
                open={reverseModal}
                onClose={() => setReverseModal(false)}
                orders={ordersWithPayments}
                payments={reversiblePayments}
                onSuccess={invalidateBalance}
            />

            {/* Payment Modal */}
            <Modal open={paymentModal} onClose={() => setPaymentModal(false)} title={t('suppliers.balance.payToSupplier')}>
                <div className="space-y-4">
                    {unpaidOrders.length > 0 && (
                        <div className="space-y-1">
                            {unpaidOrders.map((o, i) => (
                                <div key={o.id} className="flex justify-between text-xs text-gray-400 bg-gray-800 px-3 py-2 rounded-lg">
                                    <span>#{formatNumber(i + 1)} — {formatIdentifier(o.invoice_number)}</span>
                                    <span>{formatCurrency(o.amount_remaining ?? o.total, lang)}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    <form onSubmit={handlePayment} className="space-y-4">
                        {unpaidOrders.length > 0 && (
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">
                                    {t('suppliers.balance.payForSpecificOrder')}
                                    <span className="text-gray-600 ms-1">{t('suppliers.balance.optionalFifoHint')}</span>
                                </label>
                                <select
                                    value={payForm.purchase_order_id}
                                    onChange={(e) => setPayForm({ ...payForm, purchase_order_id: e.target.value })}
                                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-purple-500 text-sm"
                                >
                                    <option value="">{t('customers.balance.autoPayOldest')}</option>
                                    {unpaidOrders.map(o => (
                                        <option key={o.id} value={o.id}>
                                            {formatIdentifier(o.invoice_number)} — {formatCurrency(o.amount_remaining ?? o.total, lang)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">{t('common.amount')}</label>
                                <NumberInput

                                    value={payForm.amount}
                                    onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                                    required
                                    min="0.01"

                                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-purple-500 text-sm"
                                    placeholder="e.g. 500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">{t('orders.payModal.method')}</label>
                                <select
                                    value={payForm.method}
                                    onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}
                                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-purple-500 text-sm"
                                >
                                    {PAYMENT_METHODS.map(method => (
                                        <option key={method} value={method}>{t(`enums.paymentMethod.${method}`)}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <p className="text-xs text-gray-500">{t('suppliers.balance.creditHint')}</p>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setPaymentModal(false)}
                                className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
                            >
                                {t('common.cancel')}
                            </button>
                            <button
                                type="submit"
                                disabled={saving || !payForm.amount}
                                className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                            >
                                {saving ? t('orders.payModal.processing') : t('suppliers.balance.submitPayment')}
                            </button>
                        </div>
                    </form>
                </div>
            </Modal>

      <Modal open={attachModal} onClose={() => { setAttachModal(false); setCart([]) }} title={t('suppliers.balance.attachModalTitle')}>
    <div className="space-y-4">
        {/* Search */}
        <div>
            <label className="block text-sm text-gray-400 mb-1">{t('suppliers.balance.searchAndAddProducts')}</label>
            <ProductSearchInput
                products={allProducts
                    .filter(p => !cart.find(c => c.id === p.id))
                    .filter(p => !attachedProducts.find(a => a.id === p.id))
                }
                showCostPrice={true}
                onSelect={addToCart}
                placeholder={t('suppliers.balance.searchPlaceholder')}
            />
            {allProducts.filter(p => !attachedProducts.find(a => a.id === p.id)).length === 0 && (
                <p className="text-yellow-400 text-xs mt-1">
                    {t('suppliers.balance.allProductsLinked')}
                </p>
            )}
        </div>

        {/* Cart */}
        {cart.length > 0 && (
            <div className="space-y-2 max-h-64 overflow-y-auto">
                <p className="text-xs text-gray-500">{t('suppliers.balance.selectedProductsCount', { count: cart.length })}</p>
               {cart.map(item => (
    <div key={item.id} className="bg-gray-800 rounded-lg px-3 py-2 flex items-center gap-3">
        <span className="text-white text-sm font-medium flex-1">{item.name}</span>
        <div className="flex flex-col gap-1">
    <span className="text-gray-500 text-[10px]">{t('suppliers.balance.supplierCostPerUnit', { unit: item.unit })}</span>
    <NumberInput decimals={4}
        value={item.cost_price}
        onChange={e => updateCartItem(item.id, 'cost_price', e.target.value)}

        min="0"
        className="w-28 px-2 py-1 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:border-purple-500 text-sm"
        placeholder="0.00"
    />
</div>
        <button
            onClick={() => updateCartItem(item.id, 'is_preferred', !item.is_preferred)}
            className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                item.is_preferred
                    ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40'
                    : 'bg-gray-700 text-gray-500 border border-gray-600 hover:text-gray-300'
            }`}
        >
            {t('suppliers.balance.preferredBadge')}
        </button>
        <button
            onClick={() => removeFromCart(item.id)}
            className="text-gray-600 hover:text-red-400 text-xs transition-colors"
        >
            ✕
        </button>
    </div>
))}
            </div>
        )}

        {cart.length === 0 && (
            <div className="text-center py-4 text-gray-600 text-sm">
                {t('suppliers.balance.noProductsSelected')}
            </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
            <button
                onClick={() => { setAttachModal(false); setCart([]) }}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white"
            >
                {t('common.cancel')}
            </button>
            <button
                onClick={handleBulkAttach}
                disabled={saving || cart.length === 0}
                className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
            >
                {saving ? t('common.saving') : t('suppliers.balance.linkProducts', { count: cart.length > 0 ? cart.length : '' })}
            </button>
        </div>
    </div>
</Modal>

{/* Edit Product Modal */}
<Modal open={editModal} onClose={() => setEditModal(false)} title={t('suppliers.balance.editProductTitle', { name: selectedProduct?.name })}>
    <div className="space-y-4">
        <div>
            <label className="block text-sm text-gray-400 mb-1">
                {t('suppliers.balance.supplierCostPerUnit', { unit: selectedProduct?.unit })} ({t('common.currency')})
                <span className="text-gray-600 text-xs ms-1 block mt-0.5">{t('suppliers.balance.costPriceHint', { unit: selectedProduct?.unit })}</span>
            </label>
            <NumberInput decimals={4}

                value={pivotForm.cost_price}
                onChange={e => setPivotForm(f => ({ ...f, cost_price: e.target.value }))}

                min="0"
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-purple-500 text-sm"
            />
        </div>
        <div className="flex items-center gap-2">
            <input
                type="checkbox"
                id="is_preferred_edit"
                checked={pivotForm.is_preferred}
                onChange={e => setPivotForm(f => ({ ...f, is_preferred: e.target.checked }))}
                className="rounded"
            />
            <label htmlFor="is_preferred_edit" className="text-sm text-gray-400">
                {t('suppliers.balance.preferredCheckboxLabel')}
            </label>
        </div>
        <div>
            <label className="block text-sm text-gray-400 mb-1">{t('suppliers.balance.notesOptional')}</label>
            <input
                type="text"
                value={pivotForm.notes}
                onChange={e => setPivotForm(f => ({ ...f, notes: e.target.value }))}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-purple-500 text-sm"
            />
        </div>
        <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setEditModal(false)} className="px-4 py-2 text-sm text-gray-400 hover:text-white">
                {t('common.cancel')}
            </button>
            <button
                onClick={handleEdit}
                disabled={saving}
                className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
            >
                {saving ? t('common.saving') : t('products.edit.submit')}
            </button>
        </div>
    </div>
</Modal>
        </div>
    )
}
