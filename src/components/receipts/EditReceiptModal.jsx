import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import api from '../../api/axios'
import Modal from '../Modal'
import NumberInput from '../NumberInput'
import { useToast } from '../../hooks/useToast'
import { useTranslation } from '../../i18n/useTranslation'
import { isUncertainFailure } from '../../lib/paymentAttempt'
import { RECEIPT_METHODS, editBody, isUnchanged } from '../../lib/receipts'

const FIELD = 'w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-purple-500 text-sm'

// Every page that shows this money.
const SHOWS_THE_MONEY = ['customers', 'orders', 'cash-sheets', 'dashboard', 'reports', 'audit-log']

// Corrects the whole amount a customer paid; the server splits it over the invoices again.
// Mount it with the receipt to edit: the form starts from that receipt.
export default function EditReceiptModal({ receipt, onClose }) {
    const { t } = useTranslation()
    const { showToast } = useToast()
    const queryClient = useQueryClient()
    const [form, setForm] = useState({
        amount: String(Number(receipt.amount)),
        method: receipt.method,
        reference: receipt.payment_reference ?? '',
    })
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState(null)

    const change = (field) => (e) => {
        setForm(current => ({ ...current, [field]: e.target.value }))
        setError(null)
    }

    const reload = () => SHOWS_THE_MONEY.forEach(key => queryClient.invalidateQueries({ queryKey: [key] }))

    const save = async (e) => {
        e.preventDefault()
        const body = editBody(form)
        if (isUnchanged(receipt, body)) return onClose()

        setSaving(true)
        setError(null)
        try {
            await api.patch(`/receipts/${receipt.id}`, body)
            showToast(t('customers.balance.paymentUpdated'), 'success')
            reload()
            onClose()
        } catch (err) {
            if (err.response?.status === 409) {
                showToast(err.response.data.message, 'error')
                reload()
                onClose()
            } else if (isUncertainFailure(err)) {
                setError(t('common.paymentUncertain'))
            } else {
                setError(err.response?.data?.message || t('customers.balance.paymentUpdateFailed'))
                reload()
            }
        } finally {
            setSaving(false)
        }
    }

    return (
        <Modal open onClose={onClose} title={t('customers.balance.editPayment')} error={error}>
            <form onSubmit={save} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="receipt-amount" className="block text-sm text-gray-400 mb-1">{t('common.amount')}</label>
                        <NumberInput id="receipt-amount" value={form.amount} onChange={change('amount')}
                            required min="0.01" autoFocus className={FIELD} />
                    </div>
                    <div>
                        <label htmlFor="receipt-method" className="block text-sm text-gray-400 mb-1">{t('orders.payModal.method')}</label>
                        <select id="receipt-method" value={form.method} onChange={change('method')} className={FIELD}>
                            {RECEIPT_METHODS.map(method => (
                                <option key={method} value={method}>{t(`enums.paymentMethod.${method}`)}</option>
                            ))}
                        </select>
                    </div>
                    {form.method !== 'cash' && (
                        <div>
                            <label htmlFor="receipt-reference" className="block text-sm text-gray-400 mb-1">
                                {t(`enums.paymentReference.${form.method}`)}
                            </label>
                            <input id="receipt-reference" type="text" maxLength={255} value={form.reference}
                                onChange={change('reference')} className={FIELD} />
                        </div>
                    )}
                </div>
                <p className="text-sm text-gray-400">{t('customers.receipts.editHint')}</p>
                <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                        {t('common.cancel')}
                    </button>
                    <button type="submit" disabled={saving || !form.amount}
                        className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors">
                        {saving ? t('common.saving') : t('common.save')}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
