import { useState, useEffect, useRef} from 'react'
import { useQuery } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import BackButton from '../components/BackButton'
import ProductSearchInput from '../components/ProductSearchInput'
import CustomerSearchInput from '../components/CustomerSearchInput'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { formatCode, formatIdentifier, formatNumber } from '../lib/format'
import { parseNumber } from '../lib/number'
import { TOTAL_FORMAT, moneyTotal, orderTotals, priceText, roundTotal } from '../lib/money'
import StockAvailability from '../components/StockAvailability'
import { useStoreAvailability, baseNeedsByProduct } from '../hooks/useStoreAvailability'
import NumberInput from '../components/NumberInput'
const STORAGE_KEY = 'createOrderDraft'

export default function CreateOrder() {
    const [saving, setSaving] = useState(false)
    const [flashIndex, setFlashIndex] = useState(-1)
    const navigate = useNavigate()
    const location = useLocation()
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const productSearchRef = useRef(null)
    const {showToast} = useToast()
    const { t, dir } = useTranslation()
    // The empty-state hint points toward the product-search panel, which
    // sits at the flex-end side (opposite the reading-start edge).
    const HintIcon = dir === 'rtl' ? ChevronLeft : ChevronRight

    // ---- Form state (restored from draft) ----
    // Correct invoice opens this page with the old invoice in the route state; it replaces any draft.
    const correctionStart = location.state?.correcting
    const draft = correctionStart
        ? {
            storeId:       String(correctionStart.store_id),
            customerId:    String(correctionStart.customer_id),
            items:         correctionStart.items,
            discountValue: correctionStart.manual_total != null ? 0 : correctionStart.discount,
            discountType:  'amount',
            orderDate:     correctionStart.order_date,
            manualTotal:   correctionStart.manual_total != null ? String(correctionStart.manual_total) : '',
            correcting: {
                id:             correctionStart.id,
                invoiceNumber:  correctionStart.invoice_number,
                notes:          correctionStart.notes,
                cancelled:      false,
                payNow:         false,
            },
        }
        : (() => {
            try { return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || {} }
            catch { return {} }
        })()

    const [storeId, setStoreId] = useState(draft.storeId || '')
    const [customerId, setCustomerId] = useState(draft.customerId || '')
    const [pickedCustomer, setPickedCustomer] = useState(null)
    const [items, setItems] = useState(draft.items || [])
    const [discountValue, setDiscountValue] = useState(draft.discountValue || 0)
    const [discountType, setDiscountType] = useState(draft.discountType || 'amount')
    const [correcting, setCorrecting] = useState(draft.correcting || null)
    const [manualTotal, setManualTotal] = useState(draft.manualTotal ?? '')

    const [orderDate, setOrderDate] = useState(() => {
       return draft.correcting ? draft.orderDate : new Date().toLocaleDateString('en-CA')
    })

    // The route state has been copied into the draft; a reload must not apply it again.
    useEffect(() => {
        if (correctionStart) navigate(location.pathname, { replace: true, state: null })
    }, [])

    // Fetch data
    // A restored draft only knows the customer's id, so that one customer is loaded by id.
    const { data: draftCustomer, isError: draftCustomerError } = useQuery({
        queryKey: ['customers', customerId],
        queryFn: () => api.get(`/customers/${customerId}`).then(res => res.data.data),
        enabled: !!customerId && pickedCustomer?.id !== Number(customerId),
    })
    const { data: products = [], isLoading: productsLoading, isError: productsError } = useQuery({
        queryKey: ['products', 'all'],
        queryFn: () => api.get('/products?per_page=all').then(res => res.data.data),
    })
    const { data: stores = [], isLoading: storesLoading, isError: storesError } = useQuery({
        queryKey: ['stores'],
        queryFn: () => api.get('/stores').then(res => res.data.data),
    })

    const loading = productsLoading || storesLoading
    const loadError = productsError || storesError

    // The draft's customer is gone (deleted, or another tenant's id): start without one.
    useEffect(() => {
        if (draftCustomerError) setCustomerId('')
    }, [draftCustomerError])

    // Sales come from the store's shelf; this is only a preview of what the store holds.
    const availability = useStoreAvailability(storeId, items.map(i => i.product_id))
    const needs = baseNeedsByProduct(items, products)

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

    // ---- Persist draft on every change ----
    useEffect(() => {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
            storeId, customerId, items, discountValue, discountType, orderDate, correcting, manualTotal
        }))
    }, [storeId, customerId, items, discountValue, discountType, orderDate, correcting, manualTotal])

    // ---- Flash new item highlight ----
    useEffect(() => {
        if (flashIndex >= 0) {
            const timer = setTimeout(() => setFlashIndex(-1), 600)
            return () => clearTimeout(timer)
        }
    }, [flashIndex])

    // ---- Focus product search after customer selected ----
    useEffect(() => {
        if (customerId && productSearchRef.current) {
            setTimeout(() => productSearchRef.current?.focus(), 100)
        }
    }, [customerId])

    const handleStoreChange = (id) => {
        setStoreId(id)
        localStorage.setItem('default_store_id', id)
    }

    const selectedCustomer = !customerId
        ? null
        : pickedCustomer?.id === Number(customerId) ? pickedCustomer : draftCustomer ?? null

    const handleCustomerSelect = (customer) => {
        setPickedCustomer(customer)
        setCustomerId(customer ? String(customer.id) : '')
    }

    const getPriceForCustomer = (product) => {
        if (!selectedCustomer) return product.price
        const tier = selectedCustomer.price_tier
        return (tier !== 'default' && product[`price_${tier}`])
            ? product[`price_${tier}`]
            : product.price
    }

    const getUnitPrice = (product, unitType) => {
        const base = getPriceForCustomer(product)
        return unitType === 'secondary' && product.conversion_factor
            ? base * product.conversion_factor
            : base
    }

    // A correction keeps each line's own price (the old invoice's, or what the user types); a
    // normal invoice is priced from the list.
    const linePrice = (item, product) => correcting
        ? (parseFloat(item.unit_price) || 0)
        : getUnitPrice(product, item.unit_type)

    const lineSum = items.reduce((total, item) => {
        const product = products.find(p => p.id === parseInt(item.product_id))
        if (!product || !item.quantity) return total
        return total + linePrice(item, product) * item.quantity
    }, 0)

    const hasManualTotal = !!correcting && manualTotal !== '' && manualTotal !== null
    const totals = orderTotals(lineSum, discountType, hasManualTotal ? 0 : discountValue)
    const { subtotal, discount: discountAmount } = totals
    const grandTotal = hasManualTotal ? (parseNumber(manualTotal) || 0) : totals.total

    const itemsWithTotals = items.map((item, index) => {
        const product = products.find(p => p.id === parseInt(item.product_id))
        const lineTotal = product
            ? linePrice(item, product) * (parseInt(item.quantity) || 0)
            : 0
        return { item, index, product, lineTotal }
    })

    const handleProductSelect = (product) => {
        setItems(prev => {
            const next = [...prev, {
                product_id: String(product.id),
                quantity: 1,
                unit_type: 'base',
                unit_price: priceText(getPriceForCustomer(product))
            }]
            setFlashIndex(next.length - 1)
            // Focus the qty input of the new row after render
            setTimeout(() => {
                const el = document.querySelector(`[data-qty="${next.length - 1}"]`)
                if (el) { el.focus(); el.select() }
            }, 50)
            return next
        })
    }

    const removeItem = (index) => setItems(items.filter((_, i) => i !== index))

    const updateItem = (index, field, value) => {
        const updated = [...items]
        if (field === 'quantity' && value !== '') value = String(Math.floor(Number(value)) || 1)
        updated[index][field] = value
        setItems(updated)
    }

    // Enter on qty → back to product search
    const handleQtyKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault()
            productSearchRef.current?.focus()
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (items.length === 0) { showToast(t('orders.create.itemRequired'), 'error'); return }
        if (!storeId) { showToast(t('orders.create.storeRequired'), 'error'); return }
        if (!customerId) { showToast(t('orders.create.customerRequired'), 'error'); return }
        const discount = parseNumber(discountValue)
        if (Number.isNaN(discount)) { showToast(t('common.numberInput.invalid'), 'error'); return }
        const manual = hasManualTotal ? parseNumber(manualTotal) : null
        if (Number.isNaN(manual)) { showToast(t('common.numberInput.invalid'), 'error'); return }
        if (correcting) { await submitCorrection(discount, manual); return }
        setSaving(true)
        try {
            await api.post('/orders', {
                store_id: parseInt(storeId),
                customer_id: parseInt(customerId),
                discount: discount ?? 0,
                discount_type: discountType,
                order_date:orderDate,
                items: items.map(item => ({
                    product_id: parseInt(item.product_id),
                    quantity: parseInt(item.quantity),
                    unit_type: item.unit_type ?? 'base',
                }))
            })
            sessionStorage.removeItem(STORAGE_KEY)
            showToast(t('orders.create.created'), 'success')
            navigate('/orders')
        } catch (err) {
            showToast(err.response?.data?.message || t('orders.create.createFailed'), 'error')
        } finally {
            setSaving(false)
        }
    }

    // Cancel the old invoice (customer: its payments become store credit, which the new invoice
    // uses; walk-in: cash back, then paid again), then create the corrected one. The server
    // computes every amount. If creating fails after the cancel, a retry only creates.
    const submitCorrection = async (discount, manual) => {
        setSaving(true)
        let state = correcting
        try {
            if (!state.cancelled) {
                const { data: { data: summary } } = await api.get(`/orders/${state.id}/cancellation`)
                const walkIn = !summary.settlements.includes('credit')
                const settlement = summary.settlement_required ? (walkIn ? 'cash' : 'credit') : null
                await api.post(`/orders/${state.id}/cancel`, settlement ? { settlement } : {})
                state = { ...state, cancelled: true, payNow: walkIn && summary.cash_paid > 0 && summary.unpaid_reversed === 0 }
                setCorrecting(state)
            }
        } catch (err) {
            showToast(err.response?.data?.message || t('orders.detail.cancelFailed'), 'error')
            setSaving(false)
            return
        }

        try {
            const { data: created } = await api.post('/orders', {
                store_id:      parseInt(storeId),
                customer_id:   parseInt(customerId),
                order_date:    orderDate,
                notes:         state.notes ?? null,
                ...(manual !== null
                    ? { manual_total: manual }
                    : { discount: discount ?? 0, discount_type: discountType }),
                ...(state.payNow && { pay_immediately: true }),
                items: items.map(item => ({
                    product_id: parseInt(item.product_id),
                    quantity:   parseInt(item.quantity),
                    unit_type:  item.unit_type ?? 'base',
                    unit_price: parseFloat(item.unit_price) || 0,
                })),
            })
            sessionStorage.removeItem(STORAGE_KEY)
            showToast(t('orders.create.corrected', { invoice: created.invoice_number }), 'success')
            navigate(`/orders/${created.id}`)
        } catch (err) {
            showToast(t('orders.create.correctCreateFailed', {
                invoice: state.invoiceNumber,
                message: err.response?.data?.message || t('orders.create.createFailed'),
            }), 'error')
        } finally {
            setSaving(false)
        }
    }

    const stopCorrecting = () => {
        setCorrecting(null)
        setManualTotal('')
        setItems([])
        setDiscountValue(0)
        setCustomerId('')
        setOrderDate(new Date().toLocaleDateString('en-CA'))
    }

    if (loading) return <LoadingSpinner />

    return (
        <div className="pb-24 lg:pb-0">
            <div className="flex items-center gap-4 mb-5">
                <BackButton label={t('orders.create.backToOrders')} to="/orders" />
                <h2 className="text-2xl font-bold text-white">
                    {correcting
                        ? t('orders.create.correctingTitle', { invoice: formatIdentifier(correcting.invoiceNumber) })
                        : t('orders.create.title')}
                </h2>
            </div>

            {correcting && (
                <div className="flex items-start justify-between gap-4 mb-4 px-4 py-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                    <p className="text-amber-300 text-sm">
                        {t('orders.create.correctingHint', { invoice: formatIdentifier(correcting.invoiceNumber) })}
                    </p>
                    {!correcting.cancelled && (
                        <button
                            type="button"
                            onClick={stopCorrecting}
                            className="shrink-0 px-3 py-1.5 text-xs text-gray-300 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                        >
                            {t('orders.create.stopCorrecting')}
                        </button>
                    )}
                </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4 lg:block">
                {/* Store + Customer row */}
                <div className="contents lg:grid lg:grid-cols-3 lg:gap-4 lg:mb-4">
                    {!user.store_id && (
                        <div className="order-1 lg:order-none bg-gray-900 border border-gray-800 rounded-xl p-4">
                            <label className="block text-xs text-gray-400 mb-1.5 uppercase tracking-wider">{t('common.store')}</label>
                            <select
                                value={storeId}
                                onChange={e => handleStoreChange(e.target.value)}
                                disabled={!!correcting}
                                required
                                className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                            >
                                <option value="">{t('orders.create.chooseStore')}</option>
                                {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                    )}
                    <div className={`order-3 lg:order-none bg-gray-900 border border-gray-800 rounded-xl p-4 ${user.store_id ? 'col-span-2' : ''}`}>
                        <label className="flex items-center gap-1.5 text-xs text-gray-400 mb-1.5 uppercase tracking-wider">
                            <span className="flex items-center justify-center w-4 h-4 rounded-full bg-gray-700 text-gray-300 text-[10px] normal-case">2</span>
                            {t('orders.create.addProduct')}
                        </label>
                        <ProductSearchInput
                            products={products}
                            onSelect={handleProductSelect}
                            inputRef={productSearchRef}
                            disabled={!customerId}
                            placeholder={!customerId ? t('orders.create.selectCustomerFirst') : undefined}
                        />
                    </div>
                    <div className="order-4 lg:order-none bg-gray-900 border border-gray-800 rounded-xl p-4">
    <label className="block text-xs text-gray-400 mb-1.5 uppercase tracking-wider">
        {t('orders.create.orderDate')}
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
                <div className="contents lg:flex lg:flex-row lg:gap-4 lg:items-start">

                    {/* Items table */}
                    <div className="order-5 lg:order-none flex-1 bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto min-w-0">
                        <div className="px-4 py-2.5 border-b border-gray-800 flex items-center justify-between">
                            <h3 className="text-white text-sm font-semibold">
                                {items.length > 0 ? t('orders.create.itemsCount', { count: items.length }) : t('orders.create.items')}
                            </h3>
                            {items.length > 0 && (
                                <span className="text-xs text-gray-500">{t('orders.create.nextField')}</span>
                            )}
                        </div>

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
                                        {['common.product', 'common.quantity', 'common.amount', 'orders.create.unit', 'common.total', null].map(key => (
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
                                                    <StockAvailability availability={availability[product?.id]} product={product} needed={needs[product?.id]} />
                                                </td>
                                                <td className="px-2.5 py-1.5">
                                                    <NumberInput decimals={0}
                                                        min="1"
                                                        data-qty={index}
                                                        value={item.quantity}
                                                        onChange={e => updateItem(index, 'quantity', e.target.value)}
                                                        onKeyDown={handleQtyKeyDown}
                                                        className="w-14 px-1.5 py-1 bg-gray-800 border border-gray-700 text-white rounded text-sm text-center focus:outline-none focus:border-blue-500"
                                                    />
                                                </td>
                                                <td className="px-2.5 py-1.5">
    <NumberInput decimals={4}
        min="0"
           value={item.unit_price}
           onChange={e => updateItem(index, 'unit_price', e.target.value)}
          className="w-20 px-1.5 py-1 bg-gray-800 border border-gray-700 text-white rounded text-sm text-center focus:outline-none focus:border-blue-500"
    />
</td>
                                                <td className="px-2.5 py-1.5">
                                                    {product?.secondary_unit ? (
                                                        <div className="flex gap-0.5">
                                                            {['base', 'secondary'].map(u => (
                                                                <button
                                                                    key={u}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        updateItem(index, 'unit_type', u)
                                                                        updateItem(index, 'unit_price', priceText(getUnitPrice(product, u)))
                                                                    }}
                                                                    className={`px-1.5 py-0.5 rounded text-[11px] font-medium transition-colors ${
                                                                        item.unit_type === u ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-400'
                                                                    }`}
                                                                >
                                                                    {u === 'base' ? product.unit : product.secondary_unit}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <span className="text-gray-500 text-xs">{product?.unit ?? '—'}</span>
                                                    )}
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
                                                    <StockAvailability availability={availability[product?.id]} product={product} needed={needs[product?.id]} />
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
                                                    min="1"
                                                    data-qty={index}
                                                    value={item.quantity}
                                                    onChange={e => updateItem(index, 'quantity', e.target.value)}
                                                    onKeyDown={handleQtyKeyDown}
                                                    className="w-14 shrink-0 px-1.5 py-1.5 bg-gray-800 border border-gray-700 text-white rounded text-sm text-center focus:outline-none focus:border-blue-500"
                                                />
                                                {product?.secondary_unit ? (
                                                    <div className="flex gap-0.5 shrink-0">
                                                        {['base', 'secondary'].map(u => (
                                                            <button
                                                                key={u}
                                                                type="button"
                                                                onClick={() => {
                                                                    updateItem(index, 'unit_type', u)
                                                                    updateItem(index, 'unit_price', priceText(getUnitPrice(product, u)))
                                                                }}
                                                                className={`px-1.5 py-1 rounded text-[11px] font-medium transition-colors ${
                                                                    item.unit_type === u ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-400'
                                                                }`}
                                                            >
                                                                {u === 'base' ? product.unit : product.secondary_unit}
                                                            </button>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-500 text-xs shrink-0">{product?.unit ?? '—'}</span>
                                                )}
                                            </div>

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
                    <div className="contents lg:block lg:w-[340px] lg:shrink-0 lg:sticky lg:top-4 lg:space-y-3">

                        {/* Customer search */}
                        <div id="customer-panel" className="order-2 lg:order-none bg-gray-900 border border-gray-800 rounded-xl p-4 scroll-mt-20">
                            <p className="flex items-center gap-1.5 text-[11px] text-gray-400 mb-2 uppercase tracking-wider font-medium">
                                <span className="flex items-center justify-center w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] normal-case">1</span>
                                {t('common.customer')}
                            </p>
                            {correcting ? (
                                <p className="text-white text-sm font-medium">{selectedCustomer?.name ?? '—'}</p>
                            ) : (
                                <CustomerSearchInput
                                    selected={selectedCustomer}
                                    onSelect={handleCustomerSelect}
                                    autoFocus
                                />
                            )}
                        </div>

                        {/* Summary */}
                        <div className="order-6 lg:order-none bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-2.5">
                            <p className="text-[11px] text-gray-400 uppercase tracking-wider font-medium">{t('orders.create.summary')}</p>

                            <div className="flex justify-between text-sm text-gray-400">
                                <span>{t('common.items')}</span>
                                <span className="text-white">{formatNumber(items.length)}</span>
                            </div>

                            <div className="flex justify-between text-sm text-gray-400">
                                <span>{t('orders.subtotal')}</span>
                                <span className="text-white">{formatNumber(roundTotal(subtotal), TOTAL_FORMAT)} {t('common.currency')}</span>
                            </div>

                            {/* Discount */}
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-400">{t('orders.discount')}</span>
                                    <div className="flex rounded-lg overflow-hidden border border-gray-700">
                                        {['amount', 'percent'].map(dType => (
                                            <button
                                                key={dType}
                                                type="button"
                                                onClick={() => setDiscountType(dType)}
                                                className={`px-2 py-0.5 text-xs font-medium transition-colors ${
                                                    discountType === dType ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                                                }`}
                                            >
                                                {dType === 'amount' ? t('common.currency') : '%'}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="relative">
                                    <NumberInput
                                        min="0"
                                        max={discountType === 'percent' ? 100 : undefined}
                                        value={hasManualTotal ? 0 : discountValue}
                                        disabled={hasManualTotal}
                                        onChange={e => setDiscountValue(e.target.value)}
                                        className="w-full px-3 py-1.5 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm pe-10"
                                        placeholder="0"
                                    />
                                    <span className="absolute end-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs pointer-events-none">
                                        {discountType === 'percent' ? '%' : t('common.currency')}
                                    </span>
                                </div>
                                {discountType === 'percent' && discountAmount > 0 && (
                                    <p className="text-green-400 text-xs">
                                        {t('orders.create.discountAmount', {
                                            amount: `${formatNumber(roundTotal(discountAmount), TOTAL_FORMAT)} ${t('common.currency')}`,
                                        })}
                                    </p>
                                )}
                            </div>

                            {correcting && (
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-sm text-gray-400">{t('orders.manualTotal')}</span>
                                    <NumberInput
                                        min="0"
                                        value={manualTotal}
                                        onChange={e => setManualTotal(e.target.value)}
                                        placeholder={t('orders.create.manualTotalPlaceholder')}
                                        className="w-32 px-2 py-1.5 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm text-end"
                                    />
                                </div>
                            )}

                            <div className="flex justify-between text-lg font-bold text-white border-t border-gray-800 pt-3">
                                <span>{t('common.total')}</span>
                                <span>{formatNumber(roundTotal(grandTotal), TOTAL_FORMAT)} {t('common.currency')}</span>
                            </div>

                            <button
                                type="submit"
                                disabled={saving || items.length === 0 || !customerId}
                                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-medium rounded-lg transition-colors text-sm"
                            >
                                {saving
                                    ? t('orders.create.creating')
                                    : t(correcting ? 'orders.create.correctSubmit' : 'orders.create.submit')}
                            </button>
                        </div>
                    </div>
                </div>
            </form>

        </div>
    )
}