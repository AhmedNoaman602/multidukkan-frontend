import { useState } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatIdentifier, formatNumber } from '../../lib/format'
import { pluralForm } from '../../lib/receipts'

const KINDS = {
    customers: { owes: 'customers.balance.statusOwes', credit: 'customers.balance.statusCredit' },
    suppliers: { owes: 'suppliers.balance.statusOwed', credit: 'suppliers.balance.statusOverpaid' },
}

const COLORS = { owes: 'text-red-400', credit: 'text-green-400', settled: 'text-gray-400' }

// The balance and how many invoices are unpaid, with the list behind a button.
// `balance` is the server's: don't add up the invoices. `invoices` come oldest first, the order they get paid in.
export default function UnpaidSummary({ of, balance, invoices }) {
    const { t, lang } = useTranslation()
    const [open, setOpen] = useState(false)
    const status = balance > 0 ? 'owes' : balance < 0 ? 'credit' : 'settled'

    return (
        <div className="bg-gray-800 rounded-lg px-3 py-2">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="text-xs text-gray-400">{t(KINDS[of][status] ?? 'customers.balance.statusSettled')}</p>
                    <p className={`text-lg font-semibold ${COLORS[status]}`}>{formatCurrency(Math.abs(balance), lang)}</p>
                </div>
                <div className="text-end">
                    <p className="text-xs text-gray-400">
                        {t(`customers.balance.unpaidInvoices.${pluralForm(invoices.length, lang)}`, { count: invoices.length })}
                    </p>
                    <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
                        className="text-sm text-blue-400 hover:underline">
                        {t(open ? 'common.hideList' : 'common.showList')}
                    </button>
                </div>
            </div>
            {open && (
                <div tabIndex={0} className="mt-2 pt-1 max-h-40 overflow-y-auto border-t border-gray-700 divide-y divide-gray-700">
                    {invoices.map((invoice, i) => (
                        <div key={invoice.id} className="flex justify-between py-1.5 pe-2 text-xs text-gray-400">
                            <span>#{formatNumber(i + 1)} — {formatIdentifier(invoice.invoice_number)}</span>
                            <span>{formatCurrency(invoice.amount_remaining ?? invoice.total, lang)}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
