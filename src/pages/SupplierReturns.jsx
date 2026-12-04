import { useEffect, useState } from 'react'
import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import SupplierReturnModal from '../components/SupplierReturnModal'
import PurchaseOrderPickerModal from '../components/supplier-returns/PurchaseOrderPickerModal'
import SupplierReturnCard from '../components/supplier-returns/SupplierReturnCard'
import SupplierReturnRow from '../components/supplier-returns/SupplierReturnRow'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { formatCurrency, formatIdentifier, formatNumber } from '../lib/format'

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
    const [picking, setPicking] = useState(false)
    const [returnOrder, setReturnOrder] = useState(null)

    const { showToast } = useToast()
    const { t, lang, dir } = useTranslation()
    const queryClient = useQueryClient()

    const handleReturned = (ret) => {
        setReturnOrder(null)
        queryClient.invalidateQueries({ queryKey: ['supplier-returns'] })
        queryClient.invalidateQueries({ queryKey: ['purchase-orders'], refetchType: 'none' })
        queryClient.invalidateQueries({ queryKey: ['suppliers'], refetchType: 'none' })
        showToast(t('purchaseOrders.returnModal.done', { number: formatIdentifier(ret.return_number) }), 'success')
    }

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
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <h2 className="text-2xl font-bold text-white">{t('supplierReturns.title')}</h2>
                <button
                    type="button"
                    onClick={() => setPicking(true)}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                    + {t('returns.newReturn')}
                </button>
            </div>

            {picking && (
                <PurchaseOrderPickerModal
                    onClose={() => setPicking(false)}
                    onPick={order => { setPicking(false); setReturnOrder(order) }}
                />
            )}

            {returnOrder && (
                <SupplierReturnModal order={returnOrder} onClose={() => setReturnOrder(null)} onReturned={handleReturned} />
            )}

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
                        {rows.map(ret => <SupplierReturnCard key={ret.id} ret={ret} />)}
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
                                {rows.map(ret => <SupplierReturnRow key={ret.id} ret={ret} />)}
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
