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
import ProductSearchInput from './ProductSearchInput'

// Links several products to a supplier at once. Mount it to open it.
export default function LinkProductsModal({ supplierId, linkedProducts, allProducts, onClose, onSuccess }) {
    const { t } = useTranslation()
    const { showToast } = useToast()
    const [{ cart }, setValues, draft] = useModalDraft(`linkProducts:${supplierId}`, { cart: [] })
    const setCart = (update) => setValues(({ cart }) => ({ cart: update(cart) }))
    const [saving, setSaving] = useState(false)

    const notLinked = allProducts.filter(p => !linkedProducts.find(a => a.id === p.id))

    const addToCart = (product) => {
        if (cart.find(p => p.id === product.id)) {
            showToast(t('suppliers.balance.alreadySelected'), 'error')
            return
        }
        if (linkedProducts.find(p => p.id === product.id)) {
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

    const save = async (e) => {
        e.preventDefault()
        if (reportInvalidNumberInput()) return
        if (cart.length === 0) return
        setSaving(true)
        try {
            await api.post(`/suppliers/${supplierId}/products/bulk`, {
                products: cart.map(p => ({
                    product_id: p.id,
                    ...(p.cost_price !== '' && p.cost_price !== null && { cost_price: p.cost_price }),
                    ...(p.notes !== '' && p.notes !== null && { notes: p.notes }),
                    is_preferred: p.is_preferred,
                }))
            })
            showToast(t('suppliers.balance.bulkLinked', { count: cart.length }), 'success')
            draft.clear()
            onSuccess()
        } catch (err) {
            showToast(err.response?.data?.message || t('suppliers.balance.bulkAttachFailed'), 'error')
        } finally {
            setSaving(false)
        }
    }

    return (
        <Modal open onClose={onClose} title={t('suppliers.balance.attachModalTitle')}>
            <DraftNotice draft={draft} />
            <form onSubmit={save} className="space-y-4">
                <div>
                    <label className="block text-sm text-gray-400 mb-1">{t('suppliers.balance.searchAndAddProducts')}</label>
                    <ProductSearchInput
                        products={notLinked.filter(p => !cart.find(c => c.id === p.id))}
                        showCostPrice={true}
                        onSelect={addToCart}
                        placeholder={t('suppliers.balance.searchPlaceholder')}
                    />
                    {notLinked.length === 0 && (
                        <p className="text-yellow-400 text-xs mt-1">
                            {t('suppliers.balance.allProductsLinked')}
                        </p>
                    )}
                </div>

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
                                    type="button"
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
                                    type="button"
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
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-sm text-gray-400 hover:text-white"
                    >
                        {t('common.cancel')}
                    </button>
                    <button
                        type="submit"
                        disabled={saving || cart.length === 0}
                        className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                        {saving ? t('common.saving') : t('suppliers.balance.linkProducts', { count: cart.length > 0 ? cart.length : '' })}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
