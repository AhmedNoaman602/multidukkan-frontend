import { useEffect, useRef, useState } from 'react'
import { useTranslation } from '../i18n/useTranslation'
import NumberInput from './NumberInput'
import { PAYMENT_METHODS, entryProblem } from '../lib/cashSheet'

const INPUT_CLASS = 'w-full px-3 py-2.5 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm disabled:opacity-60'

// The line where one payment is typed. `picker` is the party search box (customers today,
// suppliers later); a new `resetKey` remounts it empty and focused for the next payment.
export default function CashSheetEntry({ picker, placeholder, entry, editing, disabled, resetKey, onChange, onSubmit, onCancel }) {
    const { t } = useTranslation()
    const Picker = picker
    const amountRef = useRef(null)
    const [problem, setProblem] = useState(null)

    const focusAmount = () => setTimeout(() => amountRef.current?.querySelector('input')?.focus(), 0)

    useEffect(() => {
        if (editing) focusAmount()
    }, [editing])

    const change = (fields) => {
        setProblem(null)
        onChange(fields)
    }

    const submit = (e) => {
        e.preventDefault()
        const found = entryProblem(entry)
        if (found) {
            setProblem(found)
            if (found === 'amount') focusAmount()
            return
        }
        onSubmit()
    }

    return (
        <>
            <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_9rem_10rem_auto] gap-3 items-start">
                <div className={disabled ? 'pointer-events-none opacity-60' : ''}>
                    <Picker
                        key={resetKey}
                        selected={entry.customer}
                        onSelect={(party) => {
                            change({ customer: party && { id: party.id, name: party.name, code: party.code, phone: party.phone } })
                            if (party) focusAmount()
                        }}
                        placeholder={placeholder}
                        autoFocus
                    />
                </div>
                <div ref={amountRef}>
                    <NumberInput
                        value={entry.amount}
                        onChange={e => change({ amount: e.target.value })}
                        disabled={disabled}
                        placeholder={t('cashSheet.amount')}
                        className={INPUT_CLASS}
                    />
                </div>
                <select
                    value={entry.method}
                    onChange={e => change({ method: e.target.value })}
                    disabled={disabled}
                    aria-label={t('cashSheet.method')}
                    className={INPUT_CLASS}
                >
                    {PAYMENT_METHODS.map(method => (
                        <option key={method} value={method}>{t(`enums.paymentMethod.${method}`)}</option>
                    ))}
                </select>
                <div className="flex gap-2">
                    <button
                        type="submit"
                        disabled={disabled}
                        className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
                    >
                        {editing ? t('cashSheet.saveEdit') : t('cashSheet.add')}
                    </button>
                    {editing && (
                        <button
                            type="button"
                            onClick={onCancel}
                            className="px-3 py-2.5 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-lg transition-colors"
                        >
                            {t('cashSheet.cancelEdit')}
                        </button>
                    )}
                </div>
            </form>
            <p className="text-red-400 text-xs mt-2 min-h-4">{problem && t(`cashSheet.problem.${problem}`)}</p>
        </>
    )
}
