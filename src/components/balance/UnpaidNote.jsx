import { useState } from 'react'
import { X } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { pluralForm } from '../../lib/receipts'
import { affectedIds, closeNote, readClosed, showsNote } from '../../lib/unpaidNote'

// Counts all the invoices, not only the page of the table on screen. `of` is 'customers' or 'suppliers'.
export default function UnpaidNote({ of, orders }) {
    const { t, lang } = useTranslation()
    const [closed, setClosed] = useState(() => readClosed(of))
    const ids = affectedIds(orders)

    if (!showsNote(ids, closed)) return null

    return (
        <div className="flex items-center justify-between gap-3 px-4 py-2 mb-3 rounded-lg bg-yellow-500/20 text-yellow-400 text-sm">
            <span>{t(`customers.balance.unpaidAfterCorrection.${pluralForm(ids.length, lang)}`, { count: ids.length })}</span>
            <button type="button" onClick={() => setClosed(closeNote(of, ids))} aria-label={t('common.close')}
                className="p-1.5 rounded hover:bg-yellow-500/20 transition-colors">
                <X size={16} aria-hidden="true" />
            </button>
        </div>
    )
}
