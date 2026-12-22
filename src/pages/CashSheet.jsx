import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import BackButton from '../components/BackButton'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import CustomerSearchInput from '../components/CustomerSearchInput'
import CashSheetEntry from '../components/CashSheetEntry'
import CashSheetTotals from '../components/CashSheetTotals'
import CashSheetRow from '../components/CashSheetRow'
import CashSheetSaveBar from '../components/CashSheetSaveBar'
import PaymentDateField from '../components/PaymentDateField'
import { usePastDateConfirm } from '../hooks/usePastDateConfirm'
import { readDraft } from '../lib/draft'
import { formatCurrency } from '../lib/format'
import { todayDate } from '../lib/paymentDate'
import {
    addRow, afterSheetError, draftKey, emptyEntry, isLocked, newSheet, readSheetDraft,
    removeRow, sheetRequest, sheetTotal, startSaving, updateRow,
} from '../lib/cashSheet'

// The supplier tab joins once supplier payments take an Idempotency-Key (plan slices 2 + 3).
const TABS = [{ id: 'customers', picker: CustomerSearchInput }]

export default function CashSheet() {
    const { t } = useTranslation()
    const [tabId, setTabId] = useState(TABS[0].id)
    const tab = TABS.find(item => item.id === tabId)

    return (
        <div className="pb-24">
            <div className="mb-4">
                <BackButton label={t('cashSheet.saved.back')} to="/cash-sheets" />
            </div>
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
    const navigate = useNavigate()
    const storageKey = draftKey(tab.id)

    const [draft] = useState(() => readSheetDraft(readDraft(storageKey), todayDate()))
    const [rows, setRows] = useState(draft.rows)
    const [sheet, setSheet] = useState(draft.sheet)
    const [dateError, setDateError] = useState(null)
    const [message, setMessage] = useState(null)
    const [entry, setEntry] = useState(() => emptyEntry(draft.rows.at(-1)?.method))
    const [editingId, setEditingId] = useState(null)
    const [latestId, setLatestId] = useState(null)
    const [entryKey, setEntryKey] = useState(0)
    const [guardPastDate, pastDateModal] = usePastDateConfirm()
    const locked = isLocked(sheet)

    useEffect(() => {
        sessionStorage.setItem(storageKey, JSON.stringify({ rows, sheet }))
    }, [rows, sheet, storageKey])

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

    const send = async () => {
        const sending = startSaving(sheet)
        setSheet(sending)
        setDateError(null)
        setMessage(null)

        const request = sheetRequest(rows, sending)
        try {
            const res = await api.post(request.url, request.body, { headers: { 'Idempotency-Key': request.key } })
            showToast(t('cashSheet.savedAll', { count: rows.length, amount: formatCurrency(sheetTotal(rows)) }), 'success')
            setRows([])
            setSheet(newSheet(todayDate()))
            setLatestId(null)
            queryClient.invalidateQueries()
            navigate(`/cash-sheets/${res.data.data.id}`)
        } catch (err) {
            const after = afterSheetError(rows, sending, err)
            setRows(after.rows)
            setSheet(after.sheet)
            setDateError(after.dateError)
            setMessage(after.message)
        }
    }

    // A retry repeats the exact request, so the date question was already answered.
    const handleSave = () => {
        if (rows.length === 0) return
        if (sheet.status === 'uncertain') send()
        else guardPastDate(sheet.date, send)
    }

    const changeDate = (date) => {
        setSheet(current => ({ ...current, date }))
        setDateError(null)
    }

    const newestFirst = rows.map((row, index) => ({ row, number: index + 1 })).reverse()

    return (
        <>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <div className="max-w-xs mb-4">
                    <PaymentDateField value={sheet.date} onChange={changeDate} disabled={locked} />
                    {dateError && <p className="text-red-400 text-xs mt-1">{dateError}</p>}
                </div>

                <CashSheetEntry
                    picker={tab.picker}
                    placeholder={t(`cashSheet.party.${tab.id}`)}
                    entry={entry}
                    editing={editingId !== null}
                    disabled={locked}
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
                            locked={locked}
                            editing={row.id === editingId}
                            latest={row.id === latestId}
                            onEdit={() => startEdit(row)}
                            onRemove={() => handleRemove(row)}
                        />
                    ))
                )}
            </div>

            <CashSheetSaveBar
                sheet={sheet}
                count={rows.length}
                message={message}
                disabled={sheet.status === 'saving' || rows.length === 0 || editingId !== null}
                onSave={handleSave}
            />
            {pastDateModal}
        </>
    )
}
