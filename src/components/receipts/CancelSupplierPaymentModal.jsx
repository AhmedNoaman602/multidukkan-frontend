import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import api from '../../api/axios'
import Modal from '../Modal'
import SupplierPaymentSplit from './SupplierPaymentSplit'
import { useToast } from '../../hooks/useToast'
import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency } from '../../lib/format'
import { isUncertainFailure } from '../../lib/paymentAttempt'
import { notCancelled } from '../../lib/receipts'
import { KINDS } from './kinds'

// For a payment that never happened: all of it is taken back, never one purchase or only the credit.
export default function CancelSupplierPaymentModal({ receipt, onClose }) {
    const { t, lang } = useTranslation()
    const { showToast } = useToast()
    const queryClient = useQueryClient()
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState(null)

    const reload = () => KINDS.suppliers.refresh.forEach(key => queryClient.invalidateQueries({ queryKey: [key] }))

    const cancelPayment = async () => {
        setSaving(true)
        setError(null)
        try {
            await api.delete(`/supplier-receipts/${receipt.id}`)
            showToast(t('suppliers.receipts.cancel.done'), 'success')
            reload()
            onClose()
        } catch (err) {
            if (err.response?.status === 409) {
                showToast(err.response.data.message, 'error')
                reload()
                onClose()
            } else if (isUncertainFailure(err)) {
                setError(t('suppliers.receipts.cancel.uncertain'))
            } else {
                setError(err.response?.data?.message || t('suppliers.receipts.cancel.failed'))
                reload()
            }
        } finally {
            setSaving(false)
        }
    }

    return (
        <Modal open onClose={onClose} title={t('suppliers.receipts.cancel.title')} error={error}>
            <div className="space-y-4 text-sm">
                <p className="text-white">
                    {t('suppliers.receipts.cancel.explain', { amount: formatCurrency(notCancelled(receipt), lang) })}
                </p>
                <div className="space-y-2 p-3 bg-gray-800/40 border border-gray-800 rounded-lg">
                    <p className="text-gray-400">{t('suppliers.receipts.cancel.takenFrom')}</p>
                    <SupplierPaymentSplit receipt={receipt} />
                </div>
                <p className="text-gray-400">{t('suppliers.receipts.cancel.warning')}</p>
                <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">
                        {t('common.back')}
                    </button>
                    <button type="button" onClick={cancelPayment} disabled={saving}
                        className="px-6 py-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-medium rounded-lg transition-colors">
                        {saving ? t('suppliers.receipts.cancel.cancelling') : t('suppliers.receipts.cancel.title')}
                    </button>
                </div>
            </div>
        </Modal>
    )
}
