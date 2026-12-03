import { useEffect, useState } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { formatCurrency, formatDate, formatIdentifier, formatNumber } from '../lib/format'

const SETTLEMENT = [
    ['offset_amount', 'offset'],
    ['cash_amount', 'cash'],
    ['credit_amount', 'credit'],
]

function useOpenRow(ret) {
    const navigate = useNavigate()
    const open = () => navigate(`/supplier-returns/${ret.id}`)

    return {
        onClick: open,
        onKeyDown: e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                open()
            }
        },
        tabIndex: 0,
        role: 'link',
    }
}

function settledParts(ret) {
    return SETTLEMENT.filter(([field]) => Number(ret[field]) > 0)
}

function itemCount(ret) {
    return ret.items.reduce((count, item) => count + Number(item.quantity), 0)
}

function PrintButton({ ret }) {
    const { t } = useTranslation()

    return (
        <button
            type="button"
            onClick={e => { e.stopPropagation(); window.open(`/supplier-returns/${ret.id}/slip`, '_blank') }}
            className="px-3 py-1 bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-medium rounded-lg hover:bg-green-500/20 transition-colors whitespace-nowrap"
        >
            {t('supplierReturns.slip.button')}
        </button>
    )
}

function ReturnCard({ ret }) {
    const { t, lang } = useTranslation()
    const rowProps = useOpenRow(ret)

    return (
        <div
            {...rowProps}
            className="bg-gray-900 border border-gray-800 rounded-xl p-4 cursor-pointer hover:border-gray-700 focus:outline-none focus-visible:border-blue-500 transition-colors"
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-white font-mono font-semibold">{formatIdentifier(ret.return_number)}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{formatDate(ret.return_date, lang)}</p>
                </div>
                <p className="text-white font-semibold whitespace-nowrap">{formatCurrency(ret.total_value, lang)}</p>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-800 grid grid-cols-2 gap-2 text-sm">
                <div>
                    <p className="text-gray-500 text-xs">{t('supplierReturns.columns.purchaseOrder')}</p>
                    <p className="text-gray-300 font-mono">{ret.invoice_number ? formatIdentifier(ret.invoice_number) : '—'}</p>
                </div>
                <div>
                    <p className="text-gray-500 text-xs">{t('common.supplier')}</p>
                    <p className="text-gray-300 truncate">{ret.supplier?.name || '—'}</p>
                </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
                {settledParts(ret).map(([field, key]) => (
                    <span key={key} className="px-2 py-1 rounded bg-gray-800 text-gray-300 text-xs">
                        {t(`supplierReturns.totals.${key}`)}: {formatCurrency(ret[field], lang)}
                    </span>
                ))}
            </div>
            <div className="flex items-center justify-between gap-3 mt-3">
                <p className="text-gray-500 text-xs">
                    {t('returns.itemsCount', { count: formatNumber(itemCount(ret)) })} · {ret.creator?.name || '—'}
                </p>
                <PrintButton ret={ret} />
            </div>
        </div>
    )
}

function ReturnRow({ ret }) {
    const { t, lang } = useTranslation()
    const rowProps = useOpenRow(ret)

    return (
        <tr
            {...rowProps}
            className="hover:bg-gray-800/50 transition-colors align-top cursor-pointer focus:outline-none focus-visible:bg-gray-800/50"
        >
            <td className="px-4 py-3 text-sm whitespace-nowrap text-white font-mono font-semibold">{formatIdentifier(ret.return_number)}</td>
            <td className="px-4 py-3 text-gray-300 text-sm whitespace-nowrap">{formatDate(ret.return_date, lang)}</td>
            <td className="px-4 py-3 text-gray-300 text-sm font-mono whitespace-nowrap">
                {ret.invoice_number ? formatIdentifier(ret.invoice_number) : '—'}
            </td>
            <td className="px-4 py-3 text-gray-300 text-sm">{ret.supplier?.name || '—'}</td>
            <td className="px-4 py-3 text-gray-300 text-sm">{formatNumber(itemCount(ret))}</td>
            <td className="px-4 py-3 text-white text-sm font-medium whitespace-nowrap">{formatCurrency(ret.total_value, lang)}</td>
            <td className="px-4 py-3 text-sm">
                {settledParts(ret).map(([field, key]) => (
                    <div key={key} className="whitespace-nowrap text-gray-300">
                        <span className="text-gray-500 text-xs">{t(`supplierReturns.totals.${key}`)}:</span>{' '}
                        {formatCurrency(ret[field], lang)}
                    </div>
                ))}
            </td>
            <td className="px-4 py-3 text-gray-400 text-sm">{ret.creator?.name || '—'}</td>
            <td className="px-4 py-3"><PrintButton ret={ret} /></td>
        </tr>
    )
}

export default function SupplierReturns() {
    const [page, setPage] = useState(1)
    const [search, setSearch] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [filterMode, setFilterMode] = useState('all')
    const [yearFilter, setYearFilter] = useState('')
    const [monthFilter, setMonthFilter] = useState('')
    const [dateFrom, setDateFrom] = useState('')
    const [dateTo, setDateTo] = useState('')
    const [dateExact, setDateExact] = useState('')

    const { showToast } = useToast()
    const { t, lang, dir } = useTranslation()

    useEffect(() => {
        const timer = setTimeout(() => {
            setSearchTerm(search.trim())
            setPage(1)
        }, 300)

        return () => clearTimeout(timer)
    }, [search])

    const { data, isLoading, isError } = useQuery({
        queryKey: ['supplier-returns', { page, searchTerm, filterMode, yearFilter, monthFilter, dateFrom, dateTo, dateExact }],
        queryFn: () => api.get('/supplier-returns', {
            params: {
                page,
                search: searchTerm || undefined,
                year: yearFilter || undefined,
                month: monthFilter || undefined,
                date_from: dateFrom || undefined,
                date_to: dateTo || undefined,
                date_exact: (filterMode === 'today' ? new Date().toLocaleDateString('en-CA') : dateExact) || undefined,
            },
        }).then(res => res.data),
        placeholderData: keepPreviousData,
    })

    useEffect(() => {
        if (isError) showToast(t('supplierReturns.loadFailed'), 'error')
    }, [isError, showToast, t])

    const rows = data?.data || []
    const totals = data?.totals
    const lastPage = data?.meta?.last_page || 1
    const years = data?.years || []
    const hasFilters = searchTerm || filterMode !== 'all'
    const emptyText = hasFilters ? t('supplierReturns.emptyFiltered') : t('supplierReturns.empty')
    const today = new Date().toLocaleDateString('en-CA')

    const chooseMode = (mode) => {
        setFilterMode(mode)
        setYearFilter('')
        setMonthFilter('')
        setDateFrom('')
        setDateTo('')
        setDateExact('')
        setPage(1)
    }

    const resetFilters = () => {
        setSearch('')
        setSearchTerm('')
        chooseMode('all')
    }

    const PrevIcon = dir === 'rtl' ? ChevronRight : ChevronLeft
    const NextIcon = dir === 'rtl' ? ChevronLeft : ChevronRight
    const fieldClass = 'px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg text-sm focus:outline-none focus:border-blue-500'

    if (isLoading) return <LoadingSpinner />

    return (
        <div>
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-white">{t('supplierReturns.title')}</h2>
                <p className="text-gray-500 text-sm mt-1">{t('supplierReturns.howToAdd')}</p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-4 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                <input
                    type="search"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder={t('supplierReturns.searchPlaceholder')}
                    className={`${fieldClass} sm:w-96`}
                />
                {hasFilters && (
                    <button onClick={resetFilters} className="text-sm text-gray-400 hover:text-white transition-colors">
                        {t('common.clearFilters')}
                    </button>
                )}

                <div className="w-full flex flex-wrap items-center gap-2">
                    <span className="text-gray-500 text-xs uppercase tracking-wider">{t('orders.list.filterLabel')}</span>
                    {['all', 'today', 'month', 'year', 'range', 'exact'].map(mode => (
                        <button
                            key={mode}
                            type="button"
                            onClick={() => chooseMode(mode)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                                filterMode === mode
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-800 text-gray-400 hover:text-white border border-gray-700'
                            }`}
                        >
                            {t(`orders.list.filterModes.${mode}`)}
                        </button>
                    ))}
                </div>

                {(filterMode === 'year' || filterMode === 'month') && (
                    <div className="w-full flex flex-wrap items-center gap-2">
                        <select value={yearFilter} onChange={e => { setYearFilter(e.target.value); setPage(1) }} className={fieldClass}>
                            <option value="">{t('orders.list.chooseYear')}</option>
                            {years.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                        {filterMode === 'month' && (
                            <select value={monthFilter} onChange={e => { setMonthFilter(e.target.value); setPage(1) }} className={fieldClass}>
                                <option value="">{t('orders.list.chooseMonth')}</option>
                                {Array.from({ length: 12 }, (_, i) => (
                                    <option key={i + 1} value={i + 1}>{t(`common.months.${i}`)}</option>
                                ))}
                            </select>
                        )}
                    </div>
                )}

                {filterMode === 'range' && (
                    <div className="w-full flex flex-wrap items-center gap-3">
                        <label className="flex items-center gap-2">
                            <span className="text-gray-500 text-sm">{t('common.from')}</span>
                            <input type="date" value={dateFrom} max={dateTo || today}
                                onChange={e => { setDateFrom(e.target.value); setPage(1) }} className={fieldClass} />
                        </label>
                        <label className="flex items-center gap-2">
                            <span className="text-gray-500 text-sm">{t('common.to')}</span>
                            <input type="date" value={dateTo} min={dateFrom} max={today}
                                onChange={e => { setDateTo(e.target.value); setPage(1) }} className={fieldClass} />
                        </label>
                    </div>
                )}

                {filterMode === 'exact' && (
                    <input type="date" value={dateExact} max={today} aria-label={t('common.date')}
                        onChange={e => { setDateExact(e.target.value); setPage(1) }} className={fieldClass} />
                )}
            </div>

            {totals && (
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 mb-4">
                    {[
                        ['count', formatNumber(totals.count), 'text-white'],
                        ['value', formatCurrency(totals.total_value, lang), 'text-white'],
                        ['offset', formatCurrency(totals.offset_amount, lang), 'text-gray-300'],
                        ['cash', formatCurrency(totals.cash_amount, lang), 'text-green-400'],
                        ['credit', formatCurrency(totals.credit_amount, lang), 'text-amber-400'],
                    ].map(([key, value, color]) => (
                        <div key={key} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                            <p className="text-gray-400 text-xs mb-1">{t(`supplierReturns.totals.${key}`)}</p>
                            <p className={`text-lg font-semibold ${color}`}>{value}</p>
                        </div>
                    ))}
                </div>
            )}

            {isError ? (
                <div className="bg-gray-900 border border-gray-800 rounded-xl text-center py-16 text-gray-500">
                    {t('supplierReturns.loadFailed')}
                </div>
            ) : (
                <>
                    <div className="lg:hidden space-y-3">
                        {rows.map(ret => <ReturnCard key={ret.id} ret={ret} />)}
                        {rows.length === 0 && (
                            <div className="bg-gray-900 border border-gray-800 rounded-xl text-center py-16 text-gray-500">{emptyText}</div>
                        )}
                    </div>

                    <div className="hidden lg:block bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-800">
                                <tr>
                                    {['returns.columns.returnNo', 'common.date', 'supplierReturns.columns.purchaseOrder', 'common.supplier', 'returns.columns.items', 'returns.columns.value', 'returns.columns.settled', 'common.createdBy', 'common.actions'].map(key => (
                                        <th key={key} className="px-4 py-3 text-start text-xs font-medium text-gray-400 uppercase tracking-wider">
                                            {t(key)}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {rows.map(ret => <ReturnRow key={ret.id} ret={ret} />)}
                            </tbody>
                        </table>

                        {rows.length === 0 && <div className="text-center py-16 text-gray-500">{emptyText}</div>}
                    </div>
                </>
            )}

            {lastPage > 1 && (
                <div className="flex justify-between items-center mt-4">
                    <button
                        onClick={() => setPage(p => p - 1)}
                        disabled={page === 1}
                        className="flex items-center gap-1 px-4 py-2 bg-gray-800 text-gray-400 text-sm rounded-lg disabled:opacity-50 hover:bg-gray-700 transition-colors"
                    >
                        <PrevIcon size={16} />
                        {t('common.previous')}
                    </button>
                    <span className="text-gray-400 text-sm">{t('common.pageOf', { page, total: lastPage })}</span>
                    <button
                        onClick={() => setPage(p => p + 1)}
                        disabled={page === lastPage}
                        className="flex items-center gap-1 px-4 py-2 bg-gray-800 text-gray-400 text-sm rounded-lg disabled:opacity-50 hover:bg-gray-700 transition-colors"
                    >
                        {t('common.next')}
                        <NextIcon size={16} />
                    </button>
                </div>
            )}
        </div>
    )
}
