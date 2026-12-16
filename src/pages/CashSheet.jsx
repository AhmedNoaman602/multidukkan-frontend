import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import api from '../api/axios'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import CustomerSearchInput from '../components/CustomerSearchInput'
import CashSheetEntry from '../components/CashSheetEntry'
import CashSheetTotals from '../components/CashSheetTotals'
import CashSheetRow from '../components/CashSheetRow'
import { readDraft } from '../lib/draft'
import { formatCurrency } from '../lib/format'
import {
    addRow, afterError, afterSaved, clearFinished, emptyEntry,
    paymentRequest, removeRow, rowsToSend, saveSummary, updateRow, withKey,
} from '../lib/cashSheet'

// The supplier tab joins once supplier payments take an Idempotency-Key (plan slices 2 + 3).
const TABS = [{ id: 'customers', picker: CustomerSearchInput }]

export default function CashSheet() {
    const { t } = useTranslation()
    const [tabId, setTabId] = useState(TABS[0].id)
    const tab = TABS.find(item => item.id === tabId)

    return (
        <div className="pb-24">
            <h2 className="text-2xl font-bold text-white mb-2">{t('cashSheet.title')}</h2>
            <p className="text-gray-400 text-sm mb-6">{t('cashSheet.hint')}</p>

            {TABS.length > 1 && (
                <div className="flex gap-2 mb-4">
                    {TABS.map(item => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setTabId(item.id)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                item.id === tabId ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                            }`}
                        >
                            {t(`cashSheet.tabs.${item.id}`)}
                        </button>
                    ))}
                </div>
            )}

            <SheetTab key={tab.id} tab={tab} />
        </div>
    )
}

function SheetTab({ tab }) {
    const { t } = useTranslation()
    const { showToast } = useToast()
    const queryClient = useQueryClient()
    const storageKey = `cashSheetDraft:${tab.id}`

    const [rows, setRows] = useState(() => {
        const saved = readDraft(storageKey).rows
        return Array.isArray(saved)
            ? saved.map(row => (row.status === 'saving' ? { ...row, status: 'uncertain' } : row))
            : []
    })
    const [entry, setEntry] = useState(() => emptyEntry(rows.at(-1)?.method))
    const [editingId, setEditingId] = useState(null)
    const [latestId, setLatestId] = useState(null)
    const [entryKey, setEntryKey] = useState(0)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        sessionStorage.setItem(storageKey, JSON.stringify({ rows }))
    }, [rows, storageKey])

    const resetEntry = () => {
        setEntry(emptyEntry(entry.method))
        setEditingId(null)
        setEntryKey(key => key + 1)
    }

    const submitEntry = () => {
        if (editingId) {
            setRows(updateRow(rows, editingId, entry))
            setLatestId(editingId)
        } else {
            const next = addRow(rows, entry)
            setRows(next)
            setLatestId(next.at(-1).id)
        }
        resetEntry()
    }

    const startEdit = (row) => {
        setEditingId(row.id)
        setEntry({ customer: row.customer, amount: row.amount, method: row.method })
    }

    const handleRemove = (row) => {
        setRows(removeRow(rows, row.id))
        if (row.id === editingId) resetEntry()
    }

    const handleSave = async () => {
        const toSend = rowsToSend(rows)
        if (toSend.length === 0) return

        setSaving(true)
        let latest = rows
        const replace = (next) => {
            latest = latest.map(row => (row.id === next.id ? next : row))
            setRows(latest)
        }

        for (const original of toSend) {
            const row = withKey(original)
            replace({ ...row, status: 'saving' })
            const request = paymentRequest(row)
            try {
                await api.post(request.url, request.body, { headers: { 'Idempotency-Key': request.key } })
                replace(afterSaved(row))
            } catch (err) {
                replace(afterError(row, err))
            }
        }

        setSaving(false)
        queryClient.invalidateQueries()
        const { saved, total, amount } = saveSummary(latest)
        setRows(clearFinished(latest))
        setLatestId(null)
        showToast(
            saved === total
                ? t('cashSheet.savedAll', { count: saved, amount: formatCurrency(amount) })
                : t('cashSheet.savedSome', { saved, total }),
            saved === total ? 'success' : 'error',
        )
    }

    const pending = rowsToSend(rows).length
    const newestFirst = rows.map((row, index) => ({ row, number: index + 1 })).reverse()

    return (
        <>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <CashSheetEntry
                    picker={tab.picker}
                    placeholder={t(`cashSheet.party.${tab.id}`)}
                    entry={entry}
                    editing={editingId !== null}
                    disabled={saving}
                    resetKey={entryKey}
                    onChange={fields => setEntry(current => ({ ...current, ...fields }))}
                    onSubmit={submitEntry}
                    onCancel={resetEntry}
                />

                <CashSheetTotals rows={rows} />

                {rows.length === 0 ? (
                    <p className="text-gray-500 text-sm py-6 text-center">{t('cashSheet.empty')}</p>
                ) : (
                    newestFirst.map(({ row, number }) => (
                        <CashSheetRow
                            key={row.id}
                            row={row}
                            number={number}
                            locked={saving}
                            editing={row.id === editingId}
                            latest={row.id === latestId}
                            onEdit={() => startEdit(row)}
                            onRemove={() => handleRemove(row)}
                        />
                    ))
                )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3 mt-4">
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving || pending === 0 || editingId !== null}
                    className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                    {saving ? t('cashSheet.saving') : t('cashSheet.saveAll', { count: pending })}
                </button>
            </div>
        </>
    )
}
