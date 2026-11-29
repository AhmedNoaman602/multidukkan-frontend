import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Modal from './Modal'
import api from '../api/axios'
import { useTranslation } from '../i18n/useTranslation'
import { formatCurrency, formatDate, formatIdentifier } from '../lib/format'

export default function InvoicePickerModal({ onClose, onPick }) {
    const { t, lang } = useTranslation()
    const [search, setSearch] = useState('')
    const [term, setTerm] = useState('')
    const [opening, setOpening] = useState(null)
    const [error, setError] = useState(null)

    useEffect(() => {
        const timer = setTimeout(() => setTerm(search.trim()), 300)

        return () => clearTimeout(timer)
    }, [search])

    const { data: invoices = [], isFetching, isError } = useQuery({
        queryKey: ['orders', 'return-picker', term],
        queryFn: () => api.get('/orders', { params: { search: term } }).then(res => res.data.data),
        enabled: term.length > 0,
    })

    const pick = async (invoice) => {
        setOpening(invoice.id)
        setError(null)
        try {
            onPick(await api.get(`/orders/${invoice.id}`).then(res => res.data))
        } catch {
            setError(t('returns.picker.openFailed'))
            setOpening(null)
        }
    }

    return (
        <Modal open onClose={onClose} title={t('returns.picker.title')} error={error}>
            <input
                type="search"
                autoFocus
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={t('returns.picker.placeholder')}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />

            <div className="mt-3 max-h-[50vh] overflow-y-auto">
                {term.length === 0 && <p className="text-gray-500 text-sm py-6 text-center">{t('returns.picker.hint')}</p>}
                {term.length > 0 && isFetching && <p className="text-gray-400 text-sm py-6 text-center">{t('returns.picker.searching')}</p>}
                {term.length > 0 && !isFetching && isError && <p className="text-red-400 text-sm py-6 text-center">{t('returns.picker.searchFailed')}</p>}
                {term.length > 0 && !isFetching && !isError && invoices.length === 0 && (
                    <p className="text-gray-500 text-sm py-6 text-center">{t('returns.picker.empty')}</p>
                )}

                {term.length > 0 && !isFetching && invoices.length > 0 && (
                    <ul className="divide-y divide-gray-800 border border-gray-800 rounded-lg">
                        {invoices.map(invoice => (
                            <li key={invoice.id}>
                                <button
                                    type="button"
                                    onClick={() => pick(invoice)}
                                    disabled={opening !== null}
                                    className="w-full flex items-center justify-between gap-3 px-3 py-2.5 text-start hover:bg-gray-800/60 disabled:opacity-50 transition-colors"
                                >
                                    <span className="min-w-0">
                                        <span className="block text-white text-sm font-mono">{formatIdentifier(invoice.invoice_number)}</span>
                                        <span className="block text-gray-400 text-xs truncate">
                                            {invoice.customer_name} · {formatDate(invoice.order_date, lang)}
                                        </span>
                                    </span>
                                    <span className="text-gray-300 text-sm whitespace-nowrap">
                                        {opening === invoice.id ? t('returns.picker.opening') : formatCurrency(invoice.total, lang)}
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </Modal>
    )
}
