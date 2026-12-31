import { useState } from 'react'
import Modal from './Modal'
import NumberInput from './NumberInput'
import api from '../api/axios'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { formatCurrency } from '../lib/format'
import { reportInvalidNumberInput } from '../lib/number'

const METHODS = ['cash', 'bank_transfer', 'check']

function firstError(err) {
    const errors = err.response?.data?.errors
    const first = errors && Object.values(errors)[0]

    return (Array.isArray(first) ? first[0] : first) || err.response?.data?.message || null
}

export default function SupplierRefundModal({ supplierId, availableCredit, onClose, onSuccess }) {
    const { t, lang } = useTranslation()
    const { showToast } = useToast()
    const [form, setForm] = useState({ amount: '', method: 'cash', notes: '' })
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState(null)

    const amountCents = Math.round(Number(form.amount) * 100)
    const tooMuch = form.amount !== '' && amountCents > Math.round(Number(availableCredit) * 100)

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (reportInvalidNumberInput() || !form.amount || tooMuch) return

        setSaving(true)
        setError(null)
        try {
            await api.post(`/suppliers/${supplierId}/refunds`, {
                amount: Number(form.amount),
                method: form.method,
                notes: form.notes.trim() || null,
            })
            showToast(t('suppliers.refunds.saved'), 'success')
            onSuccess()
        } catch (err) {
            setError(firstError(err) || t('suppliers.refunds.failed'))
        } finally {
            setSaving(false)
        }
    }

    const fieldClass = 'w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-purple-500 text-sm'

    return (
        <Modal open onClose={onClose} title={t('suppliers.refunds.title')} error={error}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-gray-400 text-sm">
                    {t('suppliers.refunds.explain', { amount: formatCurrency(availableCredit, lang) })}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">{t('common.amount')}</label>
                        <NumberInput
                            autoFocus
                            emptyHint={t('common.enterAmount')}
                            value={form.amount}
                            onChange={e => setForm({ ...form, amount: e.target.value })}
                            required
                            min="0.01"
                            className={fieldClass}
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">{t('orders.payModal.method')}</label>
                        <select
                            value={form.method}
                            onChange={e => setForm({ ...form, method: e.target.value })}
                            className={fieldClass}
                        >
                            {METHODS.map(method => (
                                <option key={method} value={method}>{t(`enums.paymentMethod.${method}`)}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {tooMuch && (
                    <p className="text-yellow-400 text-xs">
                        {t('suppliers.refunds.tooMuch', { amount: formatCurrency(availableCredit, lang) })}
                    </p>
                )}

                <div>
                    <label className="block text-sm text-gray-400 mb-1">{t('common.notes')}</label>
                    <input
                        type="text"
                        value={form.notes}
                        onChange={e => setForm({ ...form, notes: e.target.value })}
                        maxLength={500}
                        className={fieldClass}
                    />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                        {t('common.cancel')}
                    </button>
                    <button
                        type="submit"
                        disabled={saving || tooMuch}
                        className="px-6 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                        {saving ? t('common.saving') : t('suppliers.refunds.confirm')}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
