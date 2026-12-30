import Modal from './Modal'
import OrderSearchInput from './OrderSearchInput'
import { useState, useEffect } from 'react'
import api from '../api/axios'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { formatCurrency, formatIdentifier } from '../lib/format'
import NumberInput from './NumberInput'

const REFUND_METHODS = ['cash', 'bank_transfer', 'check']
const EMPTY = { amount: 0, method: 'cash', order_id: '', payment_id_target: '' }

export default function RefundModal({
    open,
    onClose,
    orders,
    payments,
    customerId,
    onSuccess
}) {
    const [refundForm, setRefundForm] = useState(EMPTY)
    const [saving, setSaving] = useState(false)
    const { showToast } = useToast()
    const { t, lang } = useTranslation()

    useEffect(() => {
        if (!open) {
            setRefundForm(EMPTY)
        }
        // Auto-set order_id when only one order
        if (open && orders.length === 1) {
            setRefundForm(f => ({ ...f, order_id: String(orders[0].id) }))
        }
    }, [open, orders])

    // Filter payments by selected order
    const filteredPayments = (payments ?? []).filter(p => {
        const hasBalance = (p.amount - (p.refunded_amount ?? 0)) > 0
        const matchesOrder = refundForm.order_id
            ? p.order_id === parseInt(refundForm.order_id)
            : true
        return hasBalance && matchesOrder && p.counts_as_cash
    })

    const chosenOrder = orders.find(o => o.id === Number(refundForm.order_id))
    const chosenPayment = filteredPayments.find(p => p.id === Number(refundForm.payment_id_target))

    const handleRefund = async (e) => {
        e.preventDefault()
        setSaving(true)
        try {
            await api.post(`/customers/${customerId}/refund`, {
                amount: parseFloat(refundForm.amount),
                method: refundForm.method,
                ...(refundForm.order_id && { order_id: parseInt(refundForm.order_id) }),
                ...(refundForm.payment_id_target && { payment_id_target: parseInt(refundForm.payment_id_target) }),
            })
            showToast(t('customers.balance.refundSuccess'), 'success')
            setRefundForm(EMPTY)
            onClose()
            onSuccess()
        } catch (err) {
            showToast(err.response?.data?.message || t('customers.balance.refundFailed'), 'error')
        } finally {
            setSaving(false)
        }
    }

    return (
        <Modal open={open} onClose={onClose} title={t('customers.balance.refundMoney')}>
            <div className="space-y-4">
                {orders.length === 0 ? (
                    <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                        <p className="text-yellow-400 text-sm">{t('customers.balance.noRefundablePayments')}</p>
                    </div>
                ) : (
                    <form onSubmit={handleRefund} className="space-y-4">

                        {/* Order selector with search — only when multiple orders */}
                        {orders.length > 1 && (
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">
                                    {t('customers.balance.chooseOrder')}
                                </label>
                                <OrderSearchInput
                                    orders={orders}
                                    value={refundForm.order_id}
                                    onSelect={(orderId) => setRefundForm({ ...refundForm, order_id: orderId, payment_id_target: '' })}
                                    renderMeta={(o) => `${formatCurrency(o.paid, lang)} ${t('orders.list.paidAmount')} (${t('customers.balance.refundable')}: ${formatCurrency(o.refundable, lang)})`}
                                />
                            </div>
                        )}

                        {/* Payment selector — filtered by selected order */}
                        {filteredPayments.length > 0 && (
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">
                                    {t('customers.balance.refundSpecificPayment')}
                                    <span className="text-gray-600 ms-1">{t('customers.balance.optionalParen')}</span>
                                </label>
                                <select
                                    value={refundForm.payment_id_target}
                                    onChange={e => setRefundForm({ ...refundForm, payment_id_target: e.target.value })}
                                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-orange-500 text-sm"
                                >
                                    <option value="">{t('customers.balance.refundAllPayments')}</option>
                                    {filteredPayments.map(p => (
                                        <option key={p.id} value={p.id}>
                                            {formatIdentifier(p.invoice_number)} — {formatCurrency(p.amount - (p.refunded_amount ?? 0), lang)} {t('common.net')}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {chosenPayment ? (
                            <p className="text-sm text-gray-400">
                                {t('customers.balance.refundableOnPayment', { amount: formatCurrency(chosenPayment.amount - (chosenPayment.refunded_amount ?? 0), lang) })}
                            </p>
                        ) : chosenOrder && (
                            <p className="text-sm text-gray-400">
                                {t('customers.balance.refundableOnInvoice', { amount: formatCurrency(chosenOrder.refundable, lang) })}
                                <span className="text-xs text-gray-500 ms-2">{t('customers.balance.cashPaymentsOnly')}</span>
                            </p>
                        )}

                        {/* Amount + Method */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">{t('common.amount')}</label>
                                <NumberInput
                                    autoFocus
                                    value={refundForm.amount}
                                    onChange={e => setRefundForm({ ...refundForm, amount: e.target.value })}
                                    required min="0.01"
                                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-orange-500 text-sm"
                                    placeholder="e.g. 150"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">{t('orders.payModal.method')}</label>
                                <select
                                    value={refundForm.method}
                                    onChange={e => setRefundForm({ ...refundForm, method: e.target.value })}
                                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-orange-500 text-sm"
                                >
                                    {REFUND_METHODS.map(method => (
                                        <option key={method} value={method}>{t(`enums.paymentMethod.${method}`)}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={onClose}
                                className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                                {t('common.cancel')}
                            </button>
                            <button type="submit" disabled={saving || !refundForm.amount}
                                className="px-6 py-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors">
                                {saving ? t('orders.payModal.processing') : t('customers.balance.executeRefund')}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </Modal>
    )
}
