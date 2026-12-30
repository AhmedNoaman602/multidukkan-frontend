import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import api from '../api/axios'
import { usePastDateConfirm } from '../hooks/usePastDateConfirm'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { formatCurrency, formatIdentifier, formatNumber } from '../lib/format'
import { createPaymentAttempt, isEarlierPaymentSaved, isUncertainFailure } from '../lib/paymentAttempt'
import { paidOnFor, todayDate } from '../lib/paymentDate'
import { RECEIPT_METHODS } from '../lib/receipts'
import Modal from './Modal'
import NumberInput from './NumberInput'
import PaymentDateField from './PaymentDateField'
import { KINDS } from './receipts/kinds'

const EMPTY = { amount: 0, method: 'cash', purchase_order_id: '' }

// Pays a supplier: the oldest unpaid purchases first, or one chosen purchase. With `purchase`, only that one.
// Keep it mounted: the retry key must outlive a close, or paying again after a lost answer pays twice.
export default function PaySupplierModal({ open, supplierId, purchase = null, unpaidOrders = [], onClose }) {
    const { t, lang } = useTranslation()
    const { showToast } = useToast()
    const queryClient = useQueryClient()
    const [form, setForm] = useState(EMPTY)
    const [payDate, setPayDate] = useState(todayDate)
    const [saving, setSaving] = useState(false)
    const [paymentAttempt] = useState(() => createPaymentAttempt())
    const [guardPastDate, pastDateModal] = usePastDateConfirm()
    const [wasOpen, setWasOpen] = useState(false)

    if (open !== wasOpen) {
        setWasOpen(open)
        if (open) {
            setPayDate(todayDate())
            if (purchase) setForm({ ...EMPTY, purchase_order_id: purchase.id })
        }
    }

    const reload = () => KINDS.suppliers.refresh.forEach(key => queryClient.invalidateQueries({ queryKey: [key] }))

    const finish = (message, type) => {
        paymentAttempt.forget()
        setForm(EMPTY)
        showToast(message, type)
        onClose()
        reload()
    }

    const sendPayment = async () => {
        const paidOn = paidOnFor(payDate)
        setSaving(true)
        try {
            await api.post('/supplier-payments', {
                supplier_id: parseInt(supplierId),
                amount: parseFloat(form.amount),
                method: form.method,
                ...(form.purchase_order_id ? { purchase_order_id: parseInt(form.purchase_order_id) } : {}),
                ...(paidOn ? { paid_on: paidOn } : {}),
            }, {
                headers: { 'Idempotency-Key': paymentAttempt.key() },
            })
            finish(t('suppliers.balance.paymentAdded'), 'success')
        } catch (err) {
            if (isEarlierPaymentSaved(err)) {
                finish(t('common.paymentAlreadySaved'), 'error')
            } else if (isUncertainFailure(err)) {
                showToast(t('common.paymentUncertain'), 'error')
                reload()
            } else {
                showToast(err.response?.data?.message || t('suppliers.balance.paymentFailed'), 'error')
            }
        } finally {
            setSaving(false)
        }
    }

    const save = (e) => {
        e.preventDefault()
        guardPastDate(payDate, sendPayment)
    }

    const title = purchase
        ? t('orders.payModal.title', { invoice: formatIdentifier(purchase.invoice_number) })
        : t('suppliers.balance.payToSupplier')

    return (
        <>
        <Modal open={open} onClose={onClose} title={title}>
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

                <form onSubmit={save} className="space-y-4">
                    {purchase && (
                        <p className="text-sm text-gray-400">
                            {t('orders.payModal.remaining', { amount: formatCurrency(purchase.amount_remaining, lang) })}
                        </p>
                    )}
                    {unpaidOrders.length > 0 && (
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">
                                {t('suppliers.balance.payForSpecificOrder')}
                                <span className="text-gray-600 ms-1">{t('suppliers.balance.optionalFifoHint')}</span>
                            </label>
                            <select
                                value={form.purchase_order_id}
                                onChange={(e) => setForm({ ...form, purchase_order_id: e.target.value })}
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
                                autoFocus
                                value={form.amount}
                                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                                required
                                min="0.01"
                                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-purple-500 text-sm"
                                placeholder="e.g. 500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">{t('orders.payModal.method')}</label>
                            <select
                                value={form.method}
                                onChange={(e) => setForm({ ...form, method: e.target.value })}
                                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-purple-500 text-sm"
                            >
                                {RECEIPT_METHODS.map(method => (
                                    <option key={method} value={method}>{t(`enums.paymentMethod.${method}`)}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <PaymentDateField value={payDate} onChange={setPayDate} disabled={saving} />

                    <p className="text-xs text-gray-500">{t('suppliers.balance.creditHint')}</p>

                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
                        >
                            {t('common.cancel')}
                        </button>
                        <button
                            type="submit"
                            disabled={saving || !form.amount}
                            className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                            {saving ? t('orders.payModal.processing') : t('suppliers.balance.submitPayment')}
                        </button>
                    </div>
                </form>
            </div>
        </Modal>
        {pastDateModal}
        </>
    )
}
