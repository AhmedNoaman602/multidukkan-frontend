import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import BackButton from '../components/BackButton'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import CashSheetEntry from '../components/CashSheetEntry'
import CashSheetTotals from '../components/CashSheetTotals'
import CashSheetRow from '../components/CashSheetRow'
import CashSheetSaveBar from '../components/CashSheetSaveBar'
import SheetTabs from '../components/cash-sheets/SheetTabs'
import { SHEET_KINDS } from '../components/cash-sheets/kinds'
import PaymentDateField from '../components/PaymentDateField'
import { usePastDateConfirm } from '../hooks/usePastDateConfirm'
import { readDraft } from '../lib/draft'
import { formatCurrency } from '../lib/format'
import { todayDate } from '../lib/paymentDate'
import { pluralForm } from '../lib/receipts'
import {
    addRow, afterSheetError, chooseDate, draftKey, emptyEntry, isLocked, newSheet, readSheetDraft,
    removeRow, sheetRequest, sheetTotal, startSaving, updateRow,
} from '../lib/cashSheet'

// Types and saves one sheet, for customers or suppliers. Each side keeps its own unsaved draft.
export default function CashSheet({ of }) {
    const { t, lang } = useTranslation()
    const { showToast } = useToast()
    const queryClient = useQueryClient()
    const navigate = useNavigate()
    const kind = SHEET_KINDS[of]
    const storageKey = draftKey(of)

    const [draft] = useState(() => readSheetDraft(readDraft(storageKey), todayDate()))
    const [rows, setRows] = useState(draft.rows)
    const [sheet, setSheet] = useState(draft.sheet)
    const [dateError, setDateError] = useState(null)
    const [message, setMessage] = useState(null)
    const [entry, setEntry] = useState(draft.entry)
    const [editingId, setEditingId] = useState(draft.editingId)
    const [latestId, setLatestId] = useState(null)
    const [entryKey, setEntryKey] = useState(0)
    const [guardPastDate, pastDateModal] = usePastDateConfirm()
    const locked = isLocked(sheet)

    useEffect(() => {
        sessionStorage.setItem(storageKey, JSON.stringify({ rows, sheet, entry, editingId }))
    }, [rows, sheet, entry, editingId, storageKey])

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
        setEntry({ party: row.party, amount: row.amount, method: row.method })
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

        const request = sheetRequest(rows, sending, kind)
        try {
            const res = await api.post(request.url, request.body, { headers: { 'Idempotency-Key': request.key } })
            showToast(t(`cashSheet.savedAll.${pluralForm(rows.length, lang)}`, { count: rows.length, amount: formatCurrency(sheetTotal(rows)) }), 'success')
            setRows([])
            setSheet(newSheet(todayDate()))
            setLatestId(null)
            queryClient.invalidateQueries()
            navigate(`${kind.path}/${res.data.data.id}`)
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
        setSheet(current => chooseDate(current, date))
        setDateError(null)
    }

    const newestFirst = rows.map((row, index) => ({ row, number: index + 1 })).reverse()

    return (
        <div className="pb-24">
            <div className="mb-4">
                <BackButton label={t('cashSheet.saved.back')} to={kind.path} />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">{t(kind.newTitle)}</h2>
            <p className="text-gray-400 text-sm mb-6">{t(kind.hint)}</p>

            <SheetTabs of={of} page="/create">
                <div className="max-w-xs mb-4">
                    <PaymentDateField value={sheet.date} onChange={changeDate} disabled={locked} />
                    {dateError && <p className="text-red-400 text-xs mt-1">{dateError}</p>}
                </div>

                <CashSheetEntry
                    of={of}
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
            </SheetTabs>

            <CashSheetSaveBar
                sheet={sheet}
                count={rows.length}
                message={message}
                disabled={sheet.status === 'saving' || rows.length === 0 || editingId !== null}
                onSave={handleSave}
            />
            {pastDateModal}
        </div>
    )
}
