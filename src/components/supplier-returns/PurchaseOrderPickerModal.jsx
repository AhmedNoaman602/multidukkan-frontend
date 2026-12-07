import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Modal from '../Modal'
import ProductSearchInput from '../ProductSearchInput'
import api from '../../api/axios'
import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatDate, formatIdentifier, formatNumber } from '../../lib/format'

export default function PurchaseOrderPickerModal({ onClose, onPick }) {
    const { t, lang } = useTranslation()
    const [search, setSearch] = useState('')
    const [term, setTerm] = useState('')
    const [product, setProduct] = useState(null)
    const [dateFrom, setDateFrom] = useState('')
    const [dateTo, setDateTo] = useState('')

    useEffect(() => {
        const timer = setTimeout(() => setTerm(search.trim()), 300)

        return () => clearTimeout(timer)
    }, [search])

    const { data: products = [] } = useQuery({
        queryKey: ['products', 'all'],
        queryFn: () => api.get('/products?per_page=all').then(res => res.data.data),
    })

    const searching = term.length > 0 || product !== null || dateFrom !== '' || dateTo !== ''

    const { data: orders = [], isFetching, isError } = useQuery({
        queryKey: ['purchase-orders', 'return-picker', term, product?.id ?? null, dateFrom, dateTo],
        queryFn: () => api.get('/purchase-orders', { params: {
            search: term || undefined,
            product_id: product?.id,
            date_from: dateFrom || undefined,
            date_to: dateTo || undefined,
        } }).then(res => res.data.data),
        enabled: searching,
    })

    const boughtOfProduct = (order) => order.items
        .filter(item => item.product_id === product.id)
        .map(item => `${formatNumber(item.quantity, {}, lang)} ${item.unit_label ?? ''}`.trim())
        .join(' + ')

    const dateClass = 'mt-1 w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg text-sm focus:outline-none focus:border-blue-500 [color-scheme:dark]'

    return (
        <Modal open onClose={onClose} title={t('supplierReturns.picker.title')}>
            <input
                type="search"
                autoFocus
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={t('supplierReturns.picker.placeholder')}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />

            <div className="mt-2">
                {product ? (
                    <div className="flex items-center justify-between gap-2 px-3 py-2 bg-gray-800 border border-blue-500/50 rounded-lg text-sm">
                        <span className="text-white truncate">{t('returns.picker.product', { name: product.name })}</span>
                        <button
                            type="button"
                            onClick={() => setProduct(null)}
                            className="text-gray-400 hover:text-white text-xs whitespace-nowrap"
                        >
                            {t('returns.picker.clearProduct')}
                        </button>
                    </div>
                ) : (
                    <ProductSearchInput
                        products={products}
                        onSelect={setProduct}
                        placeholder={t('supplierReturns.picker.productPlaceholder')}
                    />
                )}
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2">
                <label className="text-xs text-gray-400">
                    {t('returns.picker.dateFrom')}
                    <input type="date" value={dateFrom} max={dateTo || undefined} onChange={e => setDateFrom(e.target.value)} className={dateClass} />
                </label>
                <label className="text-xs text-gray-400">
                    {t('returns.picker.dateTo')}
                    <input type="date" value={dateTo} min={dateFrom || undefined} onChange={e => setDateTo(e.target.value)} className={dateClass} />
                </label>
            </div>

            <div className="mt-3 max-h-[50vh] overflow-y-auto">
                {!searching && <p className="text-gray-500 text-sm py-6 text-center">{t('supplierReturns.picker.hint')}</p>}
                {searching && isFetching && <p className="text-gray-400 text-sm py-6 text-center">{t('returns.picker.searching')}</p>}
                {searching && !isFetching && isError && <p className="text-red-400 text-sm py-6 text-center">{t('supplierReturns.picker.searchFailed')}</p>}
                {searching && !isFetching && !isError && orders.length === 0 && (
                    <p className="text-gray-500 text-sm py-6 text-center">{t('supplierReturns.picker.empty')}</p>
                )}

                {searching && !isFetching && orders.length > 0 && (
                    <ul className="divide-y divide-gray-800 border border-gray-800 rounded-lg">
                        {orders.map(order => (
                            <li key={order.id}>
                                <button
                                    type="button"
                                    onClick={() => onPick(order)}
                                    className="w-full flex items-center justify-between gap-3 px-3 py-2.5 text-start hover:bg-gray-800/60 transition-colors"
                                >
                                    <span className="min-w-0">
                                        <span className="block text-white text-sm font-mono">{formatIdentifier(order.invoice_number)}</span>
                                        <span className="block text-gray-400 text-xs truncate">
                                            {order.supplier_name} · {formatDate(order.order_date, lang)}
                                        </span>
                                        {product && (
                                            <span className="block text-blue-300 text-xs truncate">
                                                {t('supplierReturns.picker.bought', { quantity: boughtOfProduct(order) })}
                                            </span>
                                        )}
                                    </span>
                                    <span className="text-gray-300 text-sm whitespace-nowrap">{formatCurrency(order.total, lang)}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </Modal>
    )
}
