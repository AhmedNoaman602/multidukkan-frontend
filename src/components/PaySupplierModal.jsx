import { useState } from 'react'
import api from '../api/axios'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { formatCurrency, formatIdentifier, formatNumber } from '../lib/format'
import Modal from './Modal'
import NumberInput from './NumberInput'

const PAYMENT_METHODS = ['cash', 'bank_transfer', 'instapay', 'vodafone_cash', 'orange_cash', 'check']
const EMPTY = { amount: '', method: 'cash', purchase_order_id: '' }

// Pays a supplier: the oldest unpaid purchases first, or one chosen purchase.
// Keep it mounted: what was typed is still there when it is opened again.
export default function PaySupplierModal({ open, supplierId, unpaidOrders, onClose, onSuccess }) {
    const { t, lang } = useTranslation()
    const { showToast } = useToast()
    const [form, setForm] = useState(EMPTY)
    const [saving, setSaving] = useState(false)

    const save = async (e) => {
        e.preventDefault()
        setSaving(true)
        try {
            await api.post('/supplier-payments', {
                supplier_id: parseInt(supplierId),
                amount: parseFloat(form.amount),
                method: form.method,
                ...(form.purchase_order_id && {
                    purchase_order_id: parseInt(form.purchase_order_id)
                }),
            })
            showToast(t('suppliers.balance.paymentAdded'), 'success')
            setForm(EMPTY)
            onSuccess()
        } catch (err) {
            showToast(err.response?.data?.message || t('suppliers.balance.paymentFailed'), 'error')
        } finally {
            setSaving(false)
        }
    }

    return (
        <Modal open={open} onClose={onClose} title={t('suppliers.balance.payToSupplier')}>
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
    )
}
