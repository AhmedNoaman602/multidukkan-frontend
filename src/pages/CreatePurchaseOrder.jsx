import { useState, useEffect, useRef, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import BackButton from '../components/BackButton'
import ProductSearchInput from '../components/ProductSearchInput'
import SupplierSearchInput from '../components/SupplierSearchInput'
import NewProductModal from '../components/NewProductModal'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { formatCode, formatNumber } from '../lib/format'
import { parseNumber } from '../lib/number'
import { focusVisible } from '../lib/focus'
import { PRICE_FORMAT, TOTAL_FORMAT, moneyTotal, roundPrice } from '../lib/money'
import NumberInput from '../components/NumberInput'
import DraftBar from '../components/DraftBar'
import { draftDate, draftItemCount, readDraft } from '../lib/draft'
import { changeLinePrice, changeLineUnit, confirmLinePrice, convertLinePrice, convertedPrice, needsPriceReview, newLine } from '../lib/purchaseLine'
const STORAGE_KEY = 'createPurchaseOrderDraft'

const unitNameOf = (item, product) => (item.unit_type === 'secondary' ? product?.secondary_unit : product?.unit) ?? ''

const priceLabel = (value) => formatNumber(roundPrice(value), PRICE_FORMAT)

function PriceReviewNotice({ item, product, onKeep, onConvert, t }) {
    const unit = unitNameOf(item, product)
    const converted = convertedPrice(item, product?.conversion_factor)
    return (
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-yellow-400">
            <span>⚠ {t('purchaseOrders.create.priceReview', { unit })}</span>
            <button type="button" onClick={onKeep} className="underline hover:text-yellow-300">
                {t('purchaseOrders.create.keepPrice', { price: priceLabel(item.unit_price), unit })}
            </button>
            {converted !== null && (
                <button type="button" onClick={onConvert} className="underline hover:text-yellow-300">
                    {t('purchaseOrders.create.convertPrice', { price: priceLabel(converted), unit })}
                </button>
            )}
        </div>
    )
}

function UnitToggle({ item, product, onChange, className }) {
    if (!product?.secondary_unit) return <span className="text-gray-500 text-xs shrink-0">{product?.unit ?? '—'}</span>
    return (
        <div className="flex gap-0.5 shrink-0">
            {['base', 'secondary'].map(u => (
                <button
                    key={u}
                    type="button"
                    onClick={() => onChange(u)}
                    className={`px-1.5 ${className} rounded text-[11px] font-medium transition-colors ${
                        item.unit_type === u ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-400'
                    }`}
                >
                    {u === 'base' ? product.unit : product.secondary_unit}
                </button>
            ))}
        </div>
    )
}

export default function CreatePurchaseOrder() {
    const [saving, setSaving] = useState(false)
    const [flashIndex, setFlashIndex] = useState(-1)
    const [creatingProduct, setCreatingProduct] = useState(null)
    const navigate = useNavigate()
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const productSearchRef = useRef(null)

    const {showToast} = useToast()
    const { t, dir } = useTranslation()
    // The empty-state hint points toward the product-search panel, which
    // sits at the flex-end side (opposite the reading-start edge).
    const HintIcon = dir === 'rtl' ? ChevronLeft : ChevronRight

    // ---- Form state (restored from draft) ----
    const draft = readDraft(STORAGE_KEY)
    const [showDraftBar, setShowDraftBar] = useState(() => draftItemCount(draft) > 0)

    const [storeId, setStoreId] = useState(draft.storeId || '')
    const [supplierId, setSupplierId] = useState(draft.supplierId || '')
    const [pickedSupplier, setPickedSupplier] = useState(null)

    const [items, setItems] = useState(draft.items || [])

    const [pricedForSupplier, setPricedForSupplier] = useState(supplierId)

    // Track which supplier the cart's prices were fetched for.
    // Reset when the cart empties, and establish it when the first item is
    // added (pricedForSupplier is still '' — no supplier owns these prices yet).
    // Once it holds a real id, only the refresh button may change it, so
    // switching suppliers leaves it stale and raises supplierChanged.
    useEffect(() => {
    if (items.length === 0 || !pricedForSupplier) {
        setPricedForSupplier(supplierId)
    }
}, [items.length, supplierId, pricedForSupplier])

const supplierChanged = items.length > 0 && supplierId !== pricedForSupplier

    const [orderDate, setOrderDate] = useState(() => draftDate(draft, new Date().toLocaleDateString('en-CA')))

    // Fetch data
    // A restored draft only knows the supplier's id, so that one supplier is loaded by id.
    const { data: draftSupplier, isError: draftSupplierError } = useQuery({
        queryKey: ['suppliers', supplierId],
        queryFn: () => api.get(`/suppliers/${supplierId}`).then(res => res.data.data),
        enabled: !!supplierId && pickedSupplier?.id !== Number(supplierId),
    })
    const { data: products = [], isLoading: productsLoading, isError: productsError } = useQuery({
        queryKey: ['products', 'all'],
        queryFn: () => api.get('/products?per_page=all').then(res => res.data.data),
    })
    const { data: warehouses = [], isLoading: warehousesLoading, isError: warehousesError } = useQuery({
        queryKey: ['warehouses'],
        queryFn: () => api.get('/warehouses').then(res => res.data.data),
    })
    const { data: stores = [], isLoading: storesLoading, isError: storesError } = useQuery({
        queryKey: ['stores'],
        queryFn: () => api.get('/stores').then(res => res.data.data),
    })

    const loading = productsLoading || warehousesLoading || storesLoading
    const loadError = productsError || warehousesError || storesError

    // The draft's supplier is gone (deleted, or another tenant's id): start without one.
    useEffect(() => {
        if (draftSupplierError) setSupplierId('')
    }, [draftSupplierError])

    const selectedSupplier = !supplierId
        ? null
        : pickedSupplier?.id === Number(supplierId) ? pickedSupplier : draftSupplier ?? null

    const handleSupplierSelect = (supplier) => {
        setPickedSupplier(supplier)
        setSupplierId(supplier ? supplier.id : '')
    }

    const startOver = () => {
        setItems([])
        handleSupplierSelect(null)
        setOrderDate(new Date().toLocaleDateString('en-CA'))
        setShowDraftBar(false)
        setTimeout(() => focusVisible('#supplier-panel input'), 0)
    }

    useEffect(() => {
        if (loadError) showToast(t('orders.create.loadFailed'), 'error')
    }, [loadError, showToast, t])

    // Set store from user or saved default
    useEffect(() => {
        if (user.store_id) {
            setStoreId(String(user.store_id))
        } else if (!draft.storeId) {
            const saved = localStorage.getItem('default_store_id')
            if (saved) setStoreId(saved)
        }
    }, [])

      useEffect(() => {
        if (stores.length > 0 && !storeId) {
            const id = String(stores[0].id)
            setStoreId(id)
            localStorage.setItem('default_store_id', id)
        }
    }, [stores])

    const { data: supplierProducts = [] } = useQuery({
        queryKey: ['suppliers', supplierId, 'products'],
        queryFn: () => api.get(`/suppliers/${supplierId}/products`).then(res => res.data.data.products || []),
        enabled: !!supplierId,
    })



    // ---- Persist draft on every change ----
    useEffect(() => {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
            storeId, supplierId, items, orderDate
        }))
    }, [storeId, supplierId, items, orderDate])

    // ---- Flash new item highlight ----
    useEffect(() => {
        if (flashIndex >= 0) {
            const timer = setTimeout(() => setFlashIndex(-1), 600)
            return () => clearTimeout(timer)
        }
    }, [flashIndex])

    // ---- Focus product search after supplier selected ----
    useEffect(() => {
        if (supplierId && productSearchRef.current) {
            setTimeout(() => productSearchRef.current?.focus(), 100)
        }
    }, [supplierId])

    const handleStoreChange = (id) => {
        setStoreId(id)
        localStorage.setItem('default_store_id', id)
    }


    const getCostPrice = (product) => {
        const supplierProduct = supplierProducts.find(sp => sp.id === product.id)
        const supplierCost = supplierProduct?.cost_price ?? supplierProduct?.last_purchase_price
        return supplierCost ?? product.cost_price ?? product.price ?? 0
    }

    const subtotal = items.reduce((total, item) => {
        const product = products.find(p => p.id === parseInt(item.product_id))
        if (!product || !item.quantity) return total
        return total + (parseFloat(item.unit_price) || 0) * item.quantity
    }, 0)

  const grandTotal = moneyTotal(subtotal)

    const itemsWithTotals = items.map((item, index) => {
        const product = products.find(p => p.id === parseInt(item.product_id))
        const lineTotal = item.unit_price
            ? parseFloat(item.unit_price) * (parseInt(item.quantity) || 0)
            : 0
        return { item, index, product, lineTotal }
    })

    const handleProductSelect = useCallback((product) => {
        setItems(prev => {
            const next = [...prev, newLine(product, getCostPrice(product))]
            setFlashIndex(next.length - 1)
            // Focus the qty input of the new row after render
            setTimeout(() => focusVisible(`[data-qty="${next.length - 1}"]`, { select: true }), 50)
            return next
        })
    }, [supplierProducts])

    const productsWithSupplierPricing = products.map(product => {
    const supplierProduct = supplierProducts.find(sp => sp.id === product.id)
    const supplierCost = supplierProduct?.cost_price ?? supplierProduct?.last_purchase_price
    return {
        ...product,
        cost_price: supplierCost ?? product.cost_price
    }
})

    const removeItem = (index) => setItems(items.filter((_, i) => i !== index))

    const updateItem = (index, field, value) => {
        const updated = [...items]
        if (field === 'quantity' && value !== '') value = String(Math.floor(Number(value)) || 0)
        updated[index][field] = value
        setItems(updated)
    }

    const setLine = (index, change) => setItems(prev => prev.map((line, i) => (i === index ? change(line) : line)))
    const changeUnit = (index, unitType, product) => setLine(index, line => changeLineUnit(line, unitType, product?.conversion_factor))
    const changePrice = (index, value) => setLine(index, line => changeLinePrice(line, value))
    const keepPrice = (index) => setLine(index, confirmLinePrice)
    const convertPrice = (index, product) => setLine(index, line => convertLinePrice(line, product?.conversion_factor))

    // Enter on qty → focus warehouse
    const handleQtyKeyDown = (e, index) => {
        if (e.key === 'Enter') {
            e.preventDefault()
            focusVisible(`[data-wh="${index}"]`)
        }
    }

    // After warehouse select → focus back to product search
    const handleWhChange = (index, value) => {
        updateItem(index, 'warehouse_id', value)
        if (value && productSearchRef.current) {
            setTimeout(() => productSearchRef.current?.focus(), 50)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (items.length === 0) { showToast(t('purchaseOrders.create.itemRequired'), 'error'); return }
        if (!storeId) { showToast(t('purchaseOrders.create.storeRequired'), 'error'); return }
        if (items.some(needsPriceReview)) { showToast(t('purchaseOrders.create.reviewPricesFirst'), 'error'); return }
        setSaving(true)
        try {
            await api.post('/purchase-orders', {
                store_id: parseInt(storeId),
                supplier_id:parseInt(supplierId),
                order_date:orderDate,
                items: items.map(item => ({
                    product_id: parseInt(item.product_id),
                    quantity: parseInt(item.quantity),
                    warehouse_id: item.warehouse_id ? parseInt(item.warehouse_id) : null,
                    unit_type: item.unit_type ?? 'base',
                    unit_price: parseNumber(item.unit_price)
                }))
            })
            sessionStorage.removeItem(STORAGE_KEY)
            navigate('/purchase-orders')
        } catch (err) {
            showToast(err.response?.data?.message || t('purchaseOrders.create.createFailed'), 'error')
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <LoadingSpinner />

    return (
        <div>
            <div className="flex items-center gap-4 mb-5">
                <BackButton label={t('purchaseOrders.create.backToOrders')} to="/purchase-orders" />
                <h2 className="text-2xl font-bold text-white">{t('purchaseOrders.create.title')}</h2>
            </div>

            {showDraftBar && items.length > 0 && (
                <DraftBar message={t('purchaseOrders.create.unsavedDraft')} count={items.length}
                    onContinue={() => setShowDraftBar(false)} onStartOver={startOver} />
            )}

            <form onSubmit={handleSubmit}>
                {/* Store + Supplier row */}
                <div className={`grid grid-cols-1 sm:grid-cols-2 ${user.store_id ? '2xl:grid-cols-5' : '2xl:grid-cols-6'} gap-4 mb-4`}>
                    {!user.store_id && (
                        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                            <label className="block text-xs text-gray-400 mb-1.5 uppercase tracking-wider">{t('common.store')}</label>
                            <select
                                value={storeId}
                                onChange={e => handleStoreChange(e.target.value)}
                                required
                                className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                            >
                                <option value="">{t('orders.create.chooseStore')}</option>
                                {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                    )}
                    <div id="supplier-panel" className="2xl:col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-4 scroll-mt-20">
                        <label className="flex items-center gap-1.5 text-xs text-gray-400 mb-1.5 uppercase tracking-wider">
                            <span className="flex items-center justify-center w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] normal-case">1</span>
                            {t('common.supplier')}
                        </label>
                        <SupplierSearchInput
                            selected={selectedSupplier}
                            onSelect={handleSupplierSelect}
                            autoFocus
                            allowCreate
                        />
                    </div>
                    <div className="2xl:col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-4">
                        <label className="flex items-center gap-1.5 text-xs text-gray-400 mb-1.5 uppercase tracking-wider">
                            <span className="flex items-center justify-center w-4 h-4 rounded-full bg-gray-700 text-gray-300 text-[10px] normal-case">2</span>
                            {t('orders.create.addProduct')}
                        </label>
                        <ProductSearchInput
                            products={productsWithSupplierPricing}
                            onSelect={handleProductSelect}
                            showCostPrice={true}
                            inputRef={productSearchRef}
                            disabled={!supplierId}
                            placeholder={!supplierId ? t('purchaseOrders.create.selectSupplierFirst') : undefined}
                            onCreateNew={setCreatingProduct}
                        />
                        {creatingProduct !== null && (
                            <NewProductModal
                                initialName={creatingProduct}
                                initialSuppliers={selectedSupplier ? [selectedSupplier] : []}
                                onClose={() => setCreatingProduct(null)}
                                onCreated={(product) => { setCreatingProduct(null); handleProductSelect(product) }}
                            />
                        )}
                    </div>
                    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
    <label className="block text-xs text-gray-400 mb-1.5 uppercase tracking-wider">
        {t('purchaseOrders.create.orderDate')}
    </label>
    <input
        type="date"
        value={orderDate}
        max={new Date().toLocaleDateString('en-CA')}
        onChange={e => setOrderDate(e.target.value)}
        className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm"
    />
</div>
                </div>

                {/* Main: items table (left) + sticky panel (right) */}
                <div className="flex flex-col lg:flex-row gap-4 items-start">

                    {/* Items table */}
                    <div className="w-full lg:w-auto flex-1 bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto min-w-0">
                        <div className="px-4 py-2.5 border-b border-gray-800 flex items-center justify-between">
                            <h3 className="text-white text-sm font-semibold">
                                {items.length > 0 ? t('orders.create.itemsCount', { count: items.length }) : t('orders.create.items')}
                            </h3>
                            {items.length > 0 && (
                                <span className="text-xs text-gray-500">{t('orders.create.nextField')}</span>
                            )}
                        </div>
                        {supplierChanged && (
    <div className="px-4 py-2 bg-yellow-500/10 border-b border-yellow-500/20 flex items-start sm:items-center justify-between gap-2">
        <span className="text-yellow-400 text-xs">
            {t('purchaseOrders.create.supplierChanged')}
        </span>
      <button
    onClick={() => setPricedForSupplier(supplierId)}
    className="text-yellow-400 hover:text-yellow-300 text-xs shrink-0"
>
    ✕
</button>
    </div>
)}

                        {items.length === 0 ? (
                            <div className="flex items-center justify-center gap-1 py-10 text-gray-500 text-sm">
                                {t('orders.create.addItemsHint')}
                                <HintIcon size={14} />
                            </div>
                        ) : (
                            <>
                            {/* Desktop table */}
                            <table className="w-full hidden md:table">
                                <thead className="bg-gray-800">
                                    <tr>
                                        {['common.product', 'common.quantity', 'orders.create.unit', 'orders.unitPrice', 'common.warehouse', 'common.total', null].map(key => (
                                            <th key={key ?? 'actions'} className="px-2.5 py-1.5 text-start text-[11px] font-medium text-gray-400 uppercase tracking-wider">{key ? t(key) : ''}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800/60">
                                    {itemsWithTotals.map(({ item, index, product, lineTotal }) => {
                                        const isFlash = flashIndex === index

                                        return (
                                            <tr
                                                key={index}
                                                className={`transition-colors duration-500 ${isFlash ? 'bg-blue-600/15' : 'hover:bg-gray-800/30'}`}
                                            >
                                                <td className="px-2.5 py-1.5">
                                                    <p className="text-white text-sm leading-tight">{product?.name ?? '—'}</p>
                                                    {product?.sku && <p className="text-gray-500 text-[10px]">{formatCode(product.sku)}</p>}
                                                </td>
                                                <td className="px-2.5 py-1.5">
                                                    <NumberInput decimals={0}
                                                        required
                                                        min="1"
                                                        data-qty={index}
                                                        value={item.quantity}
                                                        onChange={e => updateItem(index, 'quantity', e.target.value)}
                                                        onKeyDown={e => handleQtyKeyDown(e, index)}
                                                        className="w-14 px-1.5 py-1 bg-gray-800 border border-gray-700 text-white rounded text-sm text-center focus:outline-none focus:border-blue-500"
                                                    />
                                                </td>
                                                <td className="px-2.5 py-1.5">
                                                    <UnitToggle item={item} product={product} onChange={u => changeUnit(index, u, product)} className="py-0.5" />
                                                </td>
                                                <td className="px-2.5 py-1.5">
    <div className="flex items-center gap-1">
        <NumberInput decimals={4}
            min="0"
            value={item.unit_price}
            onChange={e => changePrice(index, e.target.value)}
            className={`w-20 px-1.5 py-1 bg-gray-800 border ${needsPriceReview(item) ? 'border-yellow-500' : 'border-gray-700'} text-white rounded text-sm text-center focus:outline-none focus:border-blue-500`}
        />
        <span className="text-gray-500 text-[10px] whitespace-nowrap">{t('purchaseOrders.create.pricePerUnit', { unit: unitNameOf(item, product) })}</span>
    </div>
    {needsPriceReview(item) && (
        <PriceReviewNotice item={item} product={product} onKeep={() => keepPrice(index)} onConvert={() => convertPrice(index, product)} t={t} />
    )}
</td>
                                                <td className="px-2.5 py-1.5">
                                                    <select
                                                        data-wh={index}
                                                        value={item.warehouse_id}
                                                        onChange={e => handleWhChange(index, e.target.value)}
                                                        required
                                                        className="w-full px-1.5 py-1 bg-gray-800 border border-gray-700 text-white rounded text-xs focus:outline-none focus:border-blue-500"
                                                    >
                                                        <option value="">{t('orders.create.chooseWarehouse')}</option>
                                                       {warehouses
    .filter(w => !storeId || w.store_id === parseInt(storeId))
    .map(w => (
        <option key={w.id} value={w.id}>{w.name}</option>
    ))}
                                                    </select>
                                                </td>
                                                <td className="px-2.5 py-1.5 text-white text-sm font-medium whitespace-nowrap">
                                                    {formatNumber(moneyTotal(lineTotal), TOTAL_FORMAT)} <span className="text-gray-500 text-[10px]">{t('common.currency')}</span>
                                                </td>
                                                <td className="px-2.5 py-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => removeItem(index)}
                                                        className="text-gray-600 hover:text-red-400 transition-colors text-xs"
                                                    >
                                                        ✕
                                                    </button>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>

                            {/* Mobile cards */}
                            <div className="md:hidden divide-y divide-gray-800/60">
                                {itemsWithTotals.map(({ item, index, product, lineTotal }) => {
                                    const isFlash = flashIndex === index

                                    return (
                                        <div
                                            key={index}
                                            className={`p-3 space-y-2 transition-colors duration-500 ${isFlash ? 'bg-blue-600/15' : ''}`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="text-white text-sm leading-tight truncate">{product?.name ?? '—'}</p>
                                                    {product?.sku && <p className="text-gray-500 text-[10px] truncate">{formatCode(product.sku)}</p>}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(index)}
                                                    className="text-gray-600 hover:text-red-400 transition-colors text-sm shrink-0"
                                                >
                                                    ✕
                                                </button>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <NumberInput decimals={0}
                                                    required
                                                    min="1"
                                                    data-qty={index}
                                                    value={item.quantity}
                                                    onChange={e => updateItem(index, 'quantity', e.target.value)}
                                                    onKeyDown={e => handleQtyKeyDown(e, index)}
                                                    className="w-14 shrink-0 px-1.5 py-1.5 bg-gray-800 border border-gray-700 text-white rounded text-sm text-center focus:outline-none focus:border-blue-500"
                                                />
                                                <UnitToggle item={item} product={product} onChange={u => changeUnit(index, u, product)} className="py-1" />
                                                <NumberInput decimals={4}
                                                    min="0"
                                                    value={item.unit_price}
                                                    onChange={e => changePrice(index, e.target.value)}
                                                    className={`w-16 shrink-0 px-1.5 py-1.5 bg-gray-800 border ${needsPriceReview(item) ? 'border-yellow-500' : 'border-gray-700'} text-white rounded text-sm text-center focus:outline-none focus:border-blue-500`}
                                                />
                                                <span className="text-gray-500 text-[10px] whitespace-nowrap shrink-0">{t('purchaseOrders.create.pricePerUnit', { unit: unitNameOf(item, product) })}</span>
                                                <select
                                                    data-wh={index}
                                                    value={item.warehouse_id}
                                                    onChange={e => handleWhChange(index, e.target.value)}
                                                    required
                                                    className="flex-1 min-w-0 max-w-[9rem] px-1.5 py-1.5 bg-gray-800 border border-gray-700 text-white rounded text-xs focus:outline-none focus:border-blue-500"
                                                >
                                                    <option value="">{t('products.form.chooseWarehouse')}</option>
                                                    {warehouses
                                                        .filter(w => !storeId || w.store_id === parseInt(storeId))
                                                        .map(w => (
                                                            <option key={w.id} value={w.id}>{w.name}</option>
                                                        ))}
                                                </select>
                                            </div>
                                            {needsPriceReview(item) && (
                                                <PriceReviewNotice item={item} product={product} onKeep={() => keepPrice(index)} onConvert={() => convertPrice(index, product)} t={t} />
                                            )}

                                            <p className="text-end text-white text-sm font-medium">
                                                {formatNumber(moneyTotal(lineTotal), TOTAL_FORMAT)} <span className="text-gray-500 text-[10px]">{t('common.currency')}</span>
                                            </p>
                                        </div>
                                    )
                                })}
                            </div>
                            </>
                        )}
                    </div>

                    {/* Sticky right panel */}
                    <div className="w-full lg:w-[340px] shrink-0 lg:sticky lg:top-4 space-y-3">

                        {/* Summary */}
                        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-2.5">
                            <p className="text-[11px] text-gray-400 uppercase tracking-wider font-medium">{t('orders.create.summary')}</p>

                            <div className="flex justify-between text-sm text-gray-400">
                                <span>{t('common.items')}</span>
                                <span className="text-white">{formatNumber(items.length)}</span>
                            </div>

                            <div className="flex justify-between text-sm text-gray-400">
                                <span>{t('orders.subtotal')}</span>
                                <span className="text-white">{formatNumber(moneyTotal(subtotal), TOTAL_FORMAT)} {t('common.currency')}</span>
                            </div>

                            <div className="flex justify-between text-lg font-bold text-white border-t border-gray-800 pt-3">
                                <span>{t('common.total')}</span>
                                <span>{formatNumber(grandTotal, TOTAL_FORMAT)} {t('common.currency')}</span>
                            </div>

                            <button
                                type="submit"
                                disabled={saving || items.length === 0 || !supplierId}
                                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-medium rounded-lg transition-colors text-sm"
                            >
                                {saving ? t('purchaseOrders.create.creating') : t('purchaseOrders.create.submit')}
                            </button>
                        </div>
                    </div>
                </div>
            </form>

        </div>
    )
}