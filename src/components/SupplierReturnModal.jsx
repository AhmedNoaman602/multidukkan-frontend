import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Modal from './Modal'
import NumberInput from './NumberInput'
import api from '../api/axios'
import { useTranslation } from '../i18n/useTranslation'
import { formatCurrency, formatIdentifier, formatNumber, formatPrice } from '../lib/format'

function firstError(err) {
    const errors = err.response?.data?.errors
    const first = errors && Object.values(errors)[0]

    return (Array.isArray(first) ? first[0] : first) || err.response?.data?.message || null
}

const toCents = (value) => Math.round(Number(value) * 100)

function lineState(line, entry) {
    const quantity = entry?.quantity === '' || entry?.quantity === undefined ? 0 : Number(entry.quantity)
    const warehouseId = entry?.warehouse_id ?? line.default_warehouse_id
    const location = line.locations.find(l => l.warehouse_id === warehouseId)
    const purchaseValue = toCents(quantity * Number(line.unit_price)) / 100
    const amount = entry?.amount ?? ''

    let error = null
    if (!Number.isInteger(quantity) || quantity < 0) error = 'whole'
    else if (quantity > line.returnable) error = 'tooMany'
    else if (quantity > 0 && quantity * line.conversion_factor > (location?.base_quantity ?? 0)) error = 'noStock'
    else if (quantity > 0 && amount !== '' && toCents(amount) <= 0) error = 'amount'

    return {
        quantity,
        warehouseId,
        location,
        purchaseValue,
        amount,
        error,
        aboveCost: quantity > 0 && amount !== '' && toCents(amount) > toCents(purchaseValue),
    }
}

export default function SupplierReturnModal({ order, onClose, onReturned }) {
    const { t, lang } = useTranslation()
    const [entries, setEntries] = useState({})
    const [settlement, setSettlement] = useState('credit')
    const [notes, setNotes] = useState('')
    const [preview, setPreview] = useState(null)
    const [previewing, setPreviewing] = useState(false)
    const [previewError, setPreviewError] = useState(null)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState(null)
    const latestRequest = useRef(0)

    const { data: lines = [], isLoading, isError } = useQuery({
        queryKey: ['purchase-orders', order.id, 'return-options'],
        queryFn: () => api.get(`/purchase-orders/${order.id}/returns/options`).then(res => res.data.data),
    })

    const states = Object.fromEntries(lines.map(line => [line.purchase_order_item_id, lineState(line, entries[line.purchase_order_item_id])]))
    const hasErrors = Object.values(states).some(s => s.error !== null)
    const items = lines
        .filter(line => states[line.purchase_order_item_id].quantity > 0)
        .map(line => {
            const s = states[line.purchase_order_item_id]
            return {
                purchase_order_item_id: line.purchase_order_item_id,
                quantity: s.quantity,
                warehouse_id: s.warehouseId,
                ...(s.amount !== '' ? { amount: Number(s.amount) } : {}),
            }
        })
    const itemsKey = JSON.stringify(items)

    useEffect(() => {
        setPreview(null)
        setPreviewError(null)
        if (items.length === 0 || hasErrors) {
            setPreviewing(false)
            return
        }

        const requestId = ++latestRequest.current
        setPreviewing(true)
        const timer = setTimeout(() => {
            api.post(`/purchase-orders/${order.id}/returns/preview`, { items })
                .then(res => { if (requestId === latestRequest.current) setPreview(res.data.data) })
                .catch(err => { if (requestId === latestRequest.current) setPreviewError(firstError(err) || t('purchaseOrders.returnModal.previewFailed')) })
                .finally(() => { if (requestId === latestRequest.current) setPreviewing(false) })
        }, 400)

        return () => clearTimeout(timer)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [itemsKey, hasErrors, order.id])

    const hasLeftover = !!preview && Number(preview.leftover) > 0
    const canConfirm = !!preview && !previewing && !hasErrors && items.length > 0

    const handleConfirm = async (e) => {
        e.preventDefault()
        if (!canConfirm) return

        setSaving(true)
        setError(null)
        try {
            const res = await api.post(`/purchase-orders/${order.id}/returns`, {
                items,
                ...(hasLeftover ? { settlement } : {}),
                notes: notes.trim() || null,
            })
            onReturned(res.data.data)
        } catch (err) {
            setError(firstError(err) || t('purchaseOrders.returnModal.failed'))
        } finally {
            setSaving(false)
        }
    }

    const setEntry = (lineId, field, value) =>
        setEntries(current => ({ ...current, [lineId]: { ...current[lineId], [field]: value } }))

    const inputClass = 'px-2 py-1.5 bg-gray-800 border border-gray-600 text-white rounded-lg text-sm focus:outline-none focus:border-blue-500 disabled:opacity-40'

    return (
        <Modal open onClose={onClose} title={t('purchaseOrders.returnModal.title', { invoice: formatIdentifier(order.invoice_number) })} error={error}>
            <form onSubmit={handleConfirm} className="space-y-4 max-h-[70vh] overflow-y-auto pe-1">
                <p className="text-gray-400 text-sm">{t('purchaseOrders.returnModal.pickItems')}</p>

                {isLoading && <p className="text-gray-400 text-sm">{t('common.loadingData')}</p>}
                {isError && <p className="text-red-400 text-sm">{t('purchaseOrders.returnModal.loadFailed')}</p>}

                <div className="space-y-2">
                    {lines.map(line => {
                        const id = line.purchase_order_item_id
                        const s = states[id]
                        const done = line.returnable === 0

                        return (
                            <div key={id} className="bg-gray-800/50 border border-gray-800 rounded-lg p-3 space-y-3">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-white text-sm font-medium">
                                            {line.product_name}
                                            {line.unit_label && <span className="ms-2 px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-300 text-xs font-semibold">{line.unit_label}</span>}
                                        </p>
                                        <p className="text-gray-400 text-xs mt-0.5">
                                            {done
                                                ? t('purchaseOrders.returnModal.allReturned')
                                                : t('purchaseOrders.returnModal.lineStatus', {
                                                    bought: formatNumber(line.bought),
                                                    left: formatNumber(line.returnable),
                                                    price: formatPrice(line.unit_price, lang),
                                                })}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <NumberInput
                                            decimals={0}
                                            min="0"
                                            value={entries[id]?.quantity ?? ''}
                                            onChange={e => setEntry(id, 'quantity', e.target.value)}
                                            disabled={done}
                                            aria-label={t('purchaseOrders.returnModal.quantityFor', { product: line.product_name })}
                                            placeholder="0"
                                            className={`w-20 text-center ${inputClass}`}
                                        />
                                        {line.unit_label && <span className="text-sm font-semibold text-blue-300">{line.unit_label}</span>}
                                    </div>
                                </div>

                                {s.quantity > 0 && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <label className="block">
                                            <span className="block text-xs text-gray-400 mb-1">{t('purchaseOrders.returnModal.from')}</span>
                                            <select
                                                value={s.warehouseId}
                                                onChange={e => setEntry(id, 'warehouse_id', Number(e.target.value))}
                                                className={`w-full ${inputClass}`}
                                            >
                                                {line.locations.map(location => (
                                                    <option key={location.warehouse_id} value={location.warehouse_id}>
                                                        {t('purchaseOrders.returnModal.locationOption', {
                                                            name: location.name,
                                                            stock: formatNumber(location.base_quantity),
                                                            unit: line.base_unit ?? '',
                                                        })}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>
                                        <label className="block">
                                            <span className="block text-xs text-gray-400 mb-1">{t('purchaseOrders.returnModal.amount')}</span>
                                            <NumberInput
                                                min="0"
                                                value={s.amount !== '' ? s.amount : String(s.purchaseValue)}
                                                onChange={e => setEntry(id, 'amount', e.target.value)}
                                                className={`w-full ${inputClass}`}
                                            />
                                        </label>
                                    </div>
                                )}

                                {s.error && (
                                    <p className="text-yellow-400 text-xs">
                                        {t(`purchaseOrders.returnModal.errors.${s.error}`, {
                                            count: formatNumber(line.returnable),
                                            stock: formatNumber(s.location?.base_quantity ?? 0),
                                            unit: line.base_unit ?? '',
                                        })}
                                    </p>
                                )}
                                {!s.error && s.aboveCost && (
                                    <p className="text-yellow-400 text-xs">
                                        {t('purchaseOrders.returnModal.aboveCost', { value: formatCurrency(s.purchaseValue, lang) })}
                                    </p>
                                )}
                            </div>
                        )
                    })}
                </div>

                {previewing && <p className="text-gray-400 text-sm">{t('purchaseOrders.returnModal.calculating')}</p>}

                {previewError && (
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-4 py-3">
                        <p className="text-yellow-400 text-sm">{previewError}</p>
                    </div>
                )}

                {preview && !previewing && (
                    <div className="bg-gray-800/50 border border-gray-800 rounded-lg p-4 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400">{t('purchaseOrders.returnModal.value')}</span>
                            <span className="text-white font-semibold">{formatCurrency(preview.total_value, lang)}</span>
                        </div>
                        {preview.offsets.map(offset => (
                            <div key={offset.purchase_order_id} className="flex justify-between text-sm">
                                <span className="text-gray-400">{t('purchaseOrders.returnModal.pays', { invoice: formatIdentifier(offset.invoice_number) })}</span>
                                <span className="text-gray-300">{formatCurrency(offset.amount, lang)}</span>
                            </div>
                        ))}
                        {hasLeftover && (
                            <div className="flex justify-between text-sm border-t border-gray-700 pt-2">
                                <span className="text-gray-300">{t('purchaseOrders.returnModal.leftover')}</span>
                                <span className="text-white font-semibold">{formatCurrency(preview.leftover, lang)}</span>
                            </div>
                        )}
                    </div>
                )}

                {hasLeftover && !previewing && (
                    <fieldset className="space-y-2">
                        <legend className="text-sm text-gray-300 mb-2">
                            {t('purchaseOrders.returnModal.howToTake', { amount: formatCurrency(preview.leftover, lang) })}
                        </legend>
                        {['credit', 'cash'].map(option => (
                            <label
                                key={option}
                                className={`block border rounded-lg px-4 py-3 cursor-pointer transition-colors ${
                                    settlement === option ? 'border-teal-500/60 bg-teal-500/5' : 'border-gray-700 hover:border-gray-600'
                                }`}
                            >
                                <div className="flex items-start gap-3">
                                    <input
                                        type="radio"
                                        name="settlement"
                                        value={option}
                                        checked={settlement === option}
                                        onChange={() => setSettlement(option)}
                                        className="mt-1"
                                    />
                                    <div>
                                        <p className="text-white text-sm font-medium">{t(`purchaseOrders.returnModal.options.${option}.label`)}</p>
                                        <p className="text-gray-400 text-xs mt-0.5">
                                            {t(`purchaseOrders.returnModal.options.${option}.hint`, { amount: formatCurrency(preview.leftover, lang) })}
                                        </p>
                                    </div>
                                </div>
                            </label>
                        ))}
                    </fieldset>
                )}

                <div>
                    <label className="block text-sm text-gray-400 mb-1">{t('common.notes')}</label>
                    <textarea
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                        rows={2}
                        maxLength={1000}
                        className="w-full px-3 py-2 bg-gray-800 border border-gray-600 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm resize-none"
                    />
                </div>

                <div className="bg-red-500/5 border border-red-500/20 rounded-lg px-4 py-3">
                    <p className="text-red-400 text-xs">{t('purchaseOrders.returnModal.noUndo')}</p>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                        {t('common.close')}
                    </button>
                    <button
                        type="submit"
                        disabled={!canConfirm || saving}
                        className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                        {saving ? t('common.saving') : t('purchaseOrders.returnModal.confirm')}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
