import { useEffect, useState } from 'react'
import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import InvoicePickerModal from '../components/InvoicePickerModal'
import ReturnModal from '../components/ReturnModal'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { formatCurrency, formatDate, formatIdentifier, formatNumber } from '../lib/format'
import { visibleItems } from '../lib/returns'

const SETTLEMENT = [
    ['offset_amount', 'offset'],
    ['cash_amount', 'cash'],
    ['credit_amount', 'credit'],
]

function useExpandableRow(returns) {
    const [expanded, setExpanded] = useState(false)
    const lines = returns.flatMap(ret => ret.items.map(item => ({ ret, item })))
    const { shown, hidden } = visibleItems(lines, expanded)
    const foldable = lines.length > 2
    const toggle = () => setExpanded(open => !open)

    const rowProps = foldable ? {
        onClick: toggle,
        onKeyDown: e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                toggle()
            }
        },
        tabIndex: 0,
        'aria-expanded': expanded,
    } : {}

    return { shown, hidden, expanded, foldable, rowProps }
}

const stopRowToggle = e => e.stopPropagation()

function ReturnedItems({ shown, hidden, expanded, foldable }) {
    const { t, lang } = useTranslation()

    return (
        <div>
        <ul className="divide-y divide-gray-800/70">
            {shown.map(({ ret, item }) => (
                <li key={item.id} className={`py-1.5 first:pt-0 last:pb-0 ${ret.status === 'reversed' ? 'opacity-60' : ''}`}>
                    <div className="flex items-baseline justify-between gap-3">
                        <span className="min-w-0">
                            <span className="text-white">{item.product_name}</span>
                            <span className="text-gray-400 ms-2 whitespace-nowrap">× {formatNumber(item.quantity)}</span>
                            {item.unit_name && <span className="text-gray-500 text-xs ms-1">{item.unit_name}</span>}
                        </span>
                        <span className="text-gray-300 whitespace-nowrap">{formatCurrency(item.line_value, lang)}</span>
                    </div>
                    <div className="text-gray-500 text-xs mt-0.5">
                        <span className="font-mono">{formatIdentifier(ret.return_number)}</span>
                        <span> · {formatDate(ret.return_date, lang)}</span>
                        {ret.status === 'reversed' && (
                            <span className="ms-2 px-1.5 py-0.5 rounded bg-gray-500/20 text-gray-400">{t('returns.reversed')}</span>
                        )}
                    </div>
                </li>
            ))}
        </ul>
        {foldable && (
            <p className="mt-2 flex items-center gap-1 text-xs text-blue-400">
                <ChevronDown size={14} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
                {expanded ? t('returns.showLess') : t('returns.showMore', { count: formatNumber(hidden) })}
            </p>
        )}
        </div>
    )
}

function settledChips(amounts, t, lang) {
    return settledParts(amounts).map(([field, key]) => (
        <span key={key} className="px-2 py-1 rounded bg-gray-800 text-gray-300 text-xs">
            {t(`returns.totals.${key}`)}: {formatCurrency(amounts[field], lang)}
        </span>
    ))
}

function InvoiceReturnsCard({ row }) {
    const { t, lang } = useTranslation()
    const { rowProps, ...items } = useExpandableRow(row.returns)

    return (
        <div
            {...rowProps}
            className={`bg-gray-900 border border-gray-800 rounded-xl p-4 ${items.foldable ? 'cursor-pointer focus:outline-none focus-visible:border-blue-500' : ''}`}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    {row.order && (
                        <Link to={`/orders/${row.order.id}`} onClick={stopRowToggle} className="text-blue-400 hover:text-blue-300 font-mono">
                            {formatIdentifier(row.order.invoice_number)}
                        </Link>
                    )}
                    <p className="text-gray-300 text-sm mt-0.5 truncate">{row.customer?.name || '—'}</p>
                </div>
                <p className="text-white font-semibold whitespace-nowrap">{formatCurrency(row.amounts.total_value, lang)}</p>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-800 text-sm"><ReturnedItems {...items} /></div>
            <div className="flex flex-wrap gap-2 mt-3">{settledChips(row.amounts, t, lang)}</div>
            <p className="text-gray-500 text-xs mt-2">{creatorsOf(row.returns)}</p>
        </div>
    )
}

function InvoiceReturnsRow({ row }) {
    const { t, lang } = useTranslation()
    const { rowProps, ...items } = useExpandableRow(row.returns)

    return (
        <tr
            {...rowProps}
            className={`hover:bg-gray-800/50 transition-colors align-top ${items.foldable ? 'cursor-pointer focus:outline-none focus-visible:bg-gray-800/50' : ''}`}
        >
            <td className="px-4 py-3 text-sm whitespace-nowrap">
                {row.order ? (
                    <Link to={`/orders/${row.order.id}`} onClick={stopRowToggle} className="text-blue-400 hover:text-blue-300 font-mono">
                        {formatIdentifier(row.order.invoice_number)}
                    </Link>
                ) : '—'}
            </td>
            <td className="px-4 py-3 text-gray-300 text-sm">{row.customer?.name || '—'}</td>
            <td className="px-4 py-3 text-sm min-w-[18rem]"><ReturnedItems {...items} /></td>
            <td className="px-4 py-3 text-white text-sm font-medium whitespace-nowrap">
                {formatCurrency(row.amounts.total_value, lang)}
            </td>
            <td className="px-4 py-3 text-sm">
                {settledParts(row.amounts).map(([field, key]) => (
                    <div key={key} className="whitespace-nowrap text-gray-300">
                        <span className="text-gray-500 text-xs">{t(`returns.totals.${key}`)}:</span>{' '}
                        {formatCurrency(row.amounts[field], lang)}
                    </div>
                ))}
            </td>
            <td className="px-4 py-3 text-gray-400 text-sm">{creatorsOf(row.returns)}</td>
        </tr>
    )
}

function creatorsOf(returns) {
    return [...new Set(returns.map(ret => ret.creator?.name).filter(Boolean))].join('، ') || '—'
}

function settledParts(amounts) {
    return SETTLEMENT.filter(([field]) => Number(amounts[field]) > 0)
}

export default function CustomerReturns() {
    const [page, setPage] = useState(1)
    const [search, setSearch] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [filterMode, setFilterMode] = useState('all')
    const [yearFilter, setYearFilter] = useState('')
    const [monthFilter, setMonthFilter] = useState('')
    const [dateFrom, setDateFrom] = useState('')
    const [dateTo, setDateTo] = useState('')
    const [dateExact, setDateExact] = useState('')
    const [storeId, setStoreId] = useState('')
    const [picking, setPicking] = useState(false)
    const [returnOrder, setReturnOrder] = useState(null)

    const { showToast } = useToast()
    const queryClient = useQueryClient()

    const handleReturned = (ret) => {
        setReturnOrder(null)
        queryClient.invalidateQueries({ queryKey: ['returns'] })
        queryClient.invalidateQueries({ queryKey: ['orders'], refetchType: 'none' })
        queryClient.invalidateQueries({ queryKey: ['customers'], refetchType: 'none' })
        showToast(t('orders.returnModal.saved', { number: formatIdentifier(ret.return_number) }), 'success')
    }
    const { t, lang, dir } = useTranslation()
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const isAdmin = user.role === 'tenant_admin'

    useEffect(() => {
        const timer = setTimeout(() => {
            setSearchTerm(search.trim())
            setPage(1)
        }, 300)

        return () => clearTimeout(timer)
    }, [search])

    const { data, isLoading, isError } = useQuery({
        queryKey: ['returns', { page, searchTerm, filterMode, yearFilter, monthFilter, dateFrom, dateTo, dateExact, storeId }],
        queryFn: () => api.get('/returns', {
            params: {
                page,
                search: searchTerm || undefined,
                year: yearFilter || undefined,
                month: monthFilter || undefined,
                date_from: dateFrom || undefined,
                date_to: dateTo || undefined,
                date_exact: (filterMode === 'today' ? new Date().toLocaleDateString('en-CA') : dateExact) || undefined,
                store_id: isAdmin ? (storeId || undefined) : undefined,
            },
        }).then(res => res.data),
        placeholderData: keepPreviousData,
    })

    const { data: stores = [] } = useQuery({
        queryKey: ['stores'],
        queryFn: () => api.get('/stores').then(res => res.data.data),
        enabled: isAdmin,
    })

    useEffect(() => {
        if (isError) showToast(t('returns.loadFailed'), 'error')
    }, [isError, showToast, t])

    const rows = data?.data || []
    const totals = data?.totals
    const lastPage = data?.meta?.last_page || 1
    const years = data?.years || []
    const hasFilters = searchTerm || storeId || filterMode !== 'all'
    const emptyText = hasFilters ? t('returns.emptyFiltered') : t('returns.empty')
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
        setStoreId('')
        chooseMode('all')
    }

    const PrevIcon = dir === 'rtl' ? ChevronRight : ChevronLeft
    const NextIcon = dir === 'rtl' ? ChevronLeft : ChevronRight
    const fieldClass = 'px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg text-sm focus:outline-none focus:border-blue-500'

    if (isLoading) return <LoadingSpinner />

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <h2 className="text-2xl font-bold text-white">{t('returns.title')}</h2>
                <button
                    type="button"
                    onClick={() => setPicking(true)}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                    + {t('returns.newReturn')}
                </button>
            </div>

            {picking && (
                <InvoicePickerModal
                    onClose={() => setPicking(false)}
                    onPick={order => { setPicking(false); setReturnOrder(order) }}
                />
            )}

            {returnOrder && (
                <ReturnModal order={returnOrder} onClose={() => setReturnOrder(null)} onReturned={handleReturned} />
            )}

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-4 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                <input
                    type="search"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder={t('returns.searchPlaceholder')}
                    className={`${fieldClass} sm:w-72`}
                />
                {isAdmin && stores.length > 1 && (
                    <select value={storeId} onChange={e => { setStoreId(e.target.value); setPage(1) }} className={fieldClass}>
                        <option value="">{t('common.allStores')}</option>
                        {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                )}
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
                        ['cash', formatCurrency(totals.cash_amount, lang), 'text-orange-400'],
                        ['credit', formatCurrency(totals.credit_amount, lang), 'text-blue-400'],
                    ].map(([key, value, color]) => (
                        <div key={key} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                            <p className="text-gray-400 text-xs mb-1">{t(`returns.totals.${key}`)}</p>
                            <p className={`text-lg font-semibold ${color}`}>{value}</p>
                        </div>
                    ))}
                </div>
            )}

            {isError ? (
                <div className="bg-gray-900 border border-gray-800 rounded-xl text-center py-16 text-gray-500">
                    {t('returns.loadFailed')}
                </div>
            ) : (
                <>
                    <div className="lg:hidden space-y-3">
                        {rows.map(row => <InvoiceReturnsCard key={row.order?.id} row={row} />)}
                        {rows.length === 0 && (
                            <div className="bg-gray-900 border border-gray-800 rounded-xl text-center py-16 text-gray-500">{emptyText}</div>
                        )}
                    </div>

                    <div className="hidden lg:block bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-800">
                                <tr>
                                    {['returns.columns.invoice', 'common.customer', 'returns.columns.items', 'returns.columns.value', 'returns.columns.settled', 'common.createdBy'].map(key => (
                                        <th key={key} className="px-4 py-3 text-start text-xs font-medium text-gray-400 uppercase tracking-wider">
                                            {t(key)}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {rows.map(row => <InvoiceReturnsRow key={row.order?.id} row={row} />)}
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
