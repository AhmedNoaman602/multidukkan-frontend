import { useState } from 'react'
import Modal from './Modal'
import api from '../api/axios'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { formatCurrency, formatDate } from '../lib/format'

function firstError(err) {
    const errors = err.response?.data?.errors
    const first = errors && Object.values(errors)[0]

    return (Array.isArray(first) ? first[0] : first) || err.response?.data?.message || null
}

export default function ReverseSupplierRefundModal({ refund, onClose, onSuccess }) {
    const { t, lang } = useTranslation()
    const { showToast } = useToast()
    const [reason, setReason] = useState('')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState(null)

    const reasonOk = reason.trim().length >= 3

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!reasonOk) return

        setSaving(true)
        setError(null)
        try {
            await api.post(`/supplier-refunds/${refund.id}/reverse`, { reason: reason.trim() })
            showToast(t('suppliers.refunds.reversed'), 'success')
            onSuccess()
        } catch (err) {
            setError(firstError(err) || t('suppliers.refunds.reverseFailed'))
        } finally {
            setSaving(false)
        }
    }

    return (
        <Modal open onClose={onClose} title={t('suppliers.refunds.reverseTitle')} error={error}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="bg-gray-800 rounded-lg px-4 py-3 flex justify-between text-sm">
                    <span className="text-gray-400">
                        {t(`enums.paymentMethod.${refund.method}`)} · {formatDate(refund.created_at, lang)}
                    </span>
                    <span className="text-white font-medium">{formatCurrency(refund.amount, lang)}</span>
                </div>

                <p className="text-gray-400 text-sm">{t('suppliers.refunds.reverseExplain', { amount: formatCurrency(refund.amount, lang) })}</p>

                <div>
                    <label className="block text-sm text-gray-400 mb-1">{t('suppliers.refunds.reason')}</label>
                    <input
                        type="text"
                        value={reason}
                        onChange={e => setReason(e.target.value)}
                        maxLength={500}
                        required
                        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-orange-500 text-sm"
                    />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                        {t('common.cancel')}
                    </button>
                    <button
                        type="submit"
                        disabled={saving || !reasonOk}
                        className="px-6 py-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                        {saving ? t('common.saving') : t('suppliers.refunds.reverseConfirm')}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
