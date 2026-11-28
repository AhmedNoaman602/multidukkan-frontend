import { useEffect, useMemo, useRef, useState } from 'react'
import Modal from './Modal'
import api from '../api/axios'
import { useTranslation } from '../i18n/useTranslation'
import { formatCurrency, formatIdentifier, formatNumber } from '../lib/format'
import { canConfirmReturn, quantityError, returnItems, returnableLines, settlementChoices } from '../lib/returns'

function firstError(err) {
    const errors = err.response?.data?.errors
    const first = errors && Object.values(errors)[0]

    return (Array.isArray(first) ? first[0] : first) || err.response?.data?.message || null
}

export default function ReturnModal({ order, onClose, onReturned }) {
    const { t, lang } = useTranslation()
    const lines = useMemo(() => returnableLines(order), [order])
    const [quantities, setQuantities] = useState({})
    const [notes, setNotes] = useState('')
    const [selected, setSelected] = useState(null)
    const [preview, setPreview] = useState(null)
    const [previewing, setPreviewing] = useState(false)
    const [previewError, setPreviewError] = useState(null)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState(null)
    const latestRequest = useRef(0)

    const items = returnItems(lines, quantities)
    const itemsKey = JSON.stringify(items)
    const hasQuantityErrors = lines.some(line => quantityError(line, quantities[line.id]) !== null)

    useEffect(() => {
        setPreview(null)
        setPreviewError(null)
        setSelected(null)
        if (items.length === 0 || hasQuantityErrors) {
            setPreviewing(false)
            return
        }

        const requestId = ++latestRequest.current
        setPreviewing(true)
        const timer = setTimeout(() => {
            api.post(`/orders/${order.id}/returns/preview`, { items })
                .then(res => { if (requestId === latestRequest.current) setPreview(res.data.data) })
                .catch(err => { if (requestId === latestRequest.current) setPreviewError(firstError(err) || t('orders.returnModal.previewFailed')) })
                .finally(() => { if (requestId === latestRequest.current) setPreviewing(false) })
        }, 400)

        return () => clearTimeout(timer)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [itemsKey, hasQuantityErrors, order.id])

    const choices = settlementChoices(preview)
    const choice = selected ?? choices.preselected
    const canConfirm = !!preview && !previewing && !hasQuantityErrors && canConfirmReturn(items, choices, choice)

    const handleConfirm = async (e) => {
        e.preventDefault()
        if (!canConfirm) return

        setSaving(true)
        setError(null)
        try {
            const res = await api.post(`/orders/${order.id}/returns`, {
                items,
                ...(choices.options.length > 0 ? { settlement: choice } : {}),
                notes: notes.trim() || null,
            })
            onReturned(res.data.data)
        } catch (err) {
            setError(firstError(err) || t('orders.returnModal.failed'))
        } finally {
            setSaving(false)
        }
    }

    const setQuantity = (lineId, value) => setQuantities(current => ({ ...current, [lineId]: value }))

    return (
        <Modal open onClose={onClose} title={t('orders.returnModal.title', { invoice: formatIdentifier(order.invoice_number) })} error={error}>
            <form onSubmit={handleConfirm} className="space-y-4 max-h-[70vh] overflow-y-auto pe-1">
                <p className="text-gray-400 text-sm">{t('orders.returnModal.pickItems')}</p>

                <div className="space-y-2">
                    {lines.map(line => {
                        const lineError = quantityError(line, quantities[line.id])

                        return (
                            <div key={line.id} className="bg-gray-800/50 border border-gray-800 rounded-lg p-3">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-white text-sm font-medium">
                                            {line.product_name}
                                            {line.unit_label && <span className="ms-2 text-xs text-gray-500">{line.unit_label}</span>}
                                        </p>
                                        <p className="text-gray-400 text-xs mt-0.5">
                                            {line.remaining > 0
                                                ? t('orders.returnModal.lineStatus', {
                                                    sold: formatNumber(line.quantity),
                                                    returned: formatNumber(line.returned),
                                                    left: formatNumber(line.remaining),
                                                })
                                                : t('orders.returnModal.allReturned')}
                                        </p>
                                    </div>
                                    <input
                                        type="number"
                                        inputMode="numeric"
                                        min="0"
                                        max={line.remaining}
                                        step="1"
                                        value={quantities[line.id] ?? ''}
                                        onChange={e => setQuantity(line.id, e.target.value)}
                                        disabled={line.remaining === 0}
                                        aria-label={t('orders.returnModal.quantityFor', { product: line.product_name })}
                                        placeholder="0"
                                        className="w-20 shrink-0 px-2 py-1.5 bg-gray-800 border border-gray-600 text-white rounded-lg text-sm text-center focus:outline-none focus:border-blue-500 disabled:opacity-40"
                                    />
                                </div>
                                {lineError && (
                                    <p className="text-yellow-400 text-xs mt-2">
                                        {t(`orders.returnModal.errors.${lineError}`, { count: formatNumber(line.remaining) })}
                                    </p>
                                )}
                            </div>
                        )
                    })}
                </div>

                {previewing && <p className="text-gray-400 text-sm">{t('orders.returnModal.calculating')}</p>}

                {previewError && (
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-4 py-3">
                        <p className="text-yellow-400 text-sm">{previewError}</p>
                    </div>
                )}

                {preview && !previewing && (
                    <div className="bg-gray-800/50 border border-gray-800 rounded-lg p-4 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400">{t('orders.returnModal.value')}</span>
                            <span className="text-white font-semibold">{formatCurrency(preview.total_value, lang)}</span>
                        </div>
                        {preview.offsets.map(offset => (
                            <div key={offset.order_id} className="flex justify-between text-sm">
                                <span className="text-gray-400">{t('orders.returnModal.pays', { invoice: formatIdentifier(offset.invoice_number) })}</span>
                                <span className="text-gray-300">{formatCurrency(offset.amount, lang)}</span>
                            </div>
                        ))}
                        {Number(preview.leftover) > 0 && (
                            <div className="flex justify-between text-sm border-t border-gray-700 pt-2">
                                <span className="text-gray-300">{t('orders.returnModal.leftover')}</span>
                                <span className="text-white font-semibold">{formatCurrency(preview.leftover, lang)}</span>
                            </div>
                        )}
                    </div>
                )}

                {preview && !previewing && choices.options.length > 0 && (
                    <fieldset className="space-y-2">
                        <legend className="text-sm text-gray-300 mb-2">
                            {t('orders.returnModal.howToGiveBack', { amount: formatCurrency(preview.leftover, lang) })}
                        </legend>

                        {choices.options.map(option => {
                            const disabled = option.disabledReason !== null
                            const checked = choice === option.value

                            return (
                                <label
                                    key={option.value}
                                    className={`block border rounded-lg px-4 py-3 transition-colors ${
                                        disabled
                                            ? 'border-gray-800 opacity-60 cursor-not-allowed'
                                            : checked
                                                ? 'border-teal-500/60 bg-teal-500/5 cursor-pointer'
                                                : 'border-gray-700 hover:border-gray-600 cursor-pointer'
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <input
                                            type="radio"
                                            name="settlement"
                                            value={option.value}
                                            checked={checked}
                                            disabled={disabled}
                                            onChange={() => setSelected(option.value)}
                                            className="mt-1"
                                        />
                                        <div>
                                            <p className="text-white text-sm font-medium">{t(`orders.returnModal.options.${option.value}.label`)}</p>
                                            <p className="text-gray-400 text-xs mt-0.5">
                                                {t(`orders.returnModal.options.${option.value}.hint`, { amount: formatCurrency(preview.leftover, lang) })}
                                            </p>
                                            {disabled && (
                                                <p className="text-yellow-400 text-xs mt-1">{t(`orders.returnModal.reasons.${option.disabledReason}`)}</p>
                                            )}
                                        </div>
                                    </div>
                                </label>
                            )
                        })}
                    </fieldset>
                )}

                {choices.blockedReason && (
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-4 py-3">
                        <p className="text-yellow-400 text-sm">{t(`orders.returnModal.blocked.${choices.blockedReason}`)}</p>
                    </div>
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
                    <p className="text-red-400 text-xs">{t('orders.returnModal.noUndo')}</p>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                        {t('orders.returnModal.close')}
                    </button>
                    <button
                        type="submit"
                        disabled={!canConfirm || saving}
                        className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                        {saving ? t('orders.returnModal.saving') : t('orders.returnModal.confirm')}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
