import { useState } from 'react'
import api from '../api/axios'
import { useModalDraft } from '../hooks/useModalDraft'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { priceText } from '../lib/money'
import { reportInvalidNumberInput } from '../lib/number'
import DraftNotice from './DraftNotice'
import Modal from './Modal'
import NumberInput from './NumberInput'

// What this supplier charges for one product. Mount it with the product to edit.
export default function EditSupplierProductModal({ supplierId, product, onClose, onSuccess }) {
    const { t } = useTranslation()
    const { showToast } = useToast()
    const [form, setForm, draft] = useModalDraft(`supplierProduct:${supplierId}:${product.id}`, {
        cost_price: priceText(product.cost_price),
        is_preferred: product.is_preferred ?? false,
        notes: product.notes ?? ''
    })
    const [saving, setSaving] = useState(false)

    const save = async (e) => {
        e.preventDefault()
        if (reportInvalidNumberInput()) return
        setSaving(true)
        try {
            await api.put(`/suppliers/${supplierId}/products/${product.id}`, form)
            showToast(t('suppliers.balance.productUpdated'), 'success')
            draft.clear()
            onSuccess()
        } catch (err) {
            showToast(err.response?.data?.message || t('suppliers.balance.editFailed'), 'error')
        } finally {
            setSaving(false)
        }
    }

    return (
        <Modal open onClose={onClose} title={t('suppliers.balance.editProductTitle', { name: product.name })}>
            <DraftNotice draft={draft} />
            <form onSubmit={save} className="space-y-4">
                <div>
                    <label className="block text-sm text-gray-400 mb-1">
                        {t('suppliers.balance.supplierCostPerUnit', { unit: product.unit })} ({t('common.currency')})
                        <span className="text-gray-600 text-xs ms-1 block mt-0.5">{t('suppliers.balance.costPriceHint', { unit: product.unit })}</span>
                    </label>
                    <NumberInput decimals={4}
                        autoFocus
                        value={form.cost_price}
                        onChange={e => setForm(f => ({ ...f, cost_price: e.target.value }))}
                        min="0"
                        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-purple-500 text-sm"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        id="is_preferred_edit"
                        checked={form.is_preferred}
                        onChange={e => setForm(f => ({ ...f, is_preferred: e.target.checked }))}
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
                        value={form.notes}
                        onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-purple-500 text-sm"
                    />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-400 hover:text-white">
                        {t('common.cancel')}
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                        {saving ? t('common.saving') : t('products.edit.submit')}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
