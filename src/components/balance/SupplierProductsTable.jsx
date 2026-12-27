import { useState } from 'react'
import api from '../../api/axios'
import { useToast } from '../../hooks/useToast'
import { useTranslation } from '../../i18n/useTranslation'
import { formatDate, formatPrice } from '../../lib/format'
import EditSupplierProductModal from '../EditSupplierProductModal'
import LinkProductsModal from '../LinkProductsModal'
import NewProductModal from '../NewProductModal'

const COLUMNS = ['common.product', 'suppliers.balance.supplierCost', 'products.detail.lastPurchasePrice', 'products.detail.lastPurchase', 'products.detail.preferred', 'common.actions']

// The products linked to a supplier, and the windows that create, link and edit them.
export default function SupplierProductsTable({ supplierId, supplierName, products, allProducts, onChange }) {
    const { t, lang } = useTranslation()
    const { showToast } = useToast()
    const [creating, setCreating] = useState(false)
    const [linking, setLinking] = useState(false)
    const [editing, setEditing] = useState(null)
    const [detaching, setDetaching] = useState(null)

    const detach = async (productId) => {
        if (!confirm(t('suppliers.balance.detachConfirm'))) return
        setDetaching(productId)
        try {
            await api.delete(`/suppliers/${supplierId}/products/${productId}`)
            showToast(t('suppliers.balance.productDetached'), 'success')
            onChange()
        } catch (err) {
            showToast(err.response?.data?.message || t('suppliers.balance.detachFailed'), 'error')
        } finally {
            setDetaching(null)
        }
    }

    const price = (value, unit) => value
        ? <>{formatPrice(value, lang)} <span className="text-gray-500 text-xs">{t('purchaseOrders.create.pricePerUnit', { unit })}</span></>
        : '—'

    return (
        <>
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto mb-6">
                <div className="px-4 py-3 border-b border-gray-800 flex items-center justify-between">
                    <h3 className="text-white font-semibold">
                        {t('products.title')}
                        <span className="ms-2 text-sm font-normal text-gray-400">
                            ({products.length})
                        </span>
                    </h3>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCreating(true)}
                            className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 text-sm rounded-lg transition-colors"
                        >
                            {t('suppliers.balance.newProduct')}
                        </button>
                        <button
                            onClick={() => setLinking(true)}
                            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded-lg transition-colors"
                        >
                            {t('products.addProduct')}
                        </button>
                    </div>
                </div>
                {products.length > 0 ? (
                    <table className="w-full">
                        <thead className="bg-gray-800">
                            <tr>
                                {COLUMNS.map(key => (
                                    <th key={key} className="px-4 py-3 text-start text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        {t(key)}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {products.map(product => (
                                <tr key={product.id} className="hover:bg-gray-800/50 transition-colors">
                                    <td className="px-4 py-3 text-white text-sm font-medium">{product.name}</td>
                                    <td className="px-4 py-3 text-white text-sm">
                                        {price(product.cost_price ?? product.last_purchase_price, product.unit)}
                                    </td>
                                    <td className="px-4 py-3 text-gray-400 text-sm">
                                        {price(product.last_purchase_price, product.unit)}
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
                                            onClick={() => setEditing(product)}
                                            className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium rounded-lg hover:bg-blue-500/20 transition-colors"
                                        >
                                            {t('common.edit')}
                                        </button>
                                        <button
                                            onClick={() => detach(product.id)}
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

            {creating && (
                <NewProductModal
                    initialSuppliers={[{ id: Number(supplierId), name: supplierName }]}
                    onClose={() => setCreating(false)}
                    onCreated={() => setCreating(false)}
                />
            )}

            {linking && (
                <LinkProductsModal
                    supplierId={supplierId}
                    linkedProducts={products}
                    allProducts={allProducts}
                    onClose={() => setLinking(false)}
                    onSuccess={() => { setLinking(false); onChange() }}
                />
            )}

            {editing && (
                <EditSupplierProductModal
                    supplierId={supplierId}
                    product={editing}
                    onClose={() => setEditing(null)}
                    onSuccess={() => { setEditing(null); onChange() }}
                />
            )}
        </>
    )
}
