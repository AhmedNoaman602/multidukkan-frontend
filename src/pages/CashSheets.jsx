import { useEffect, useState } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import CashSheetFilterBar from '../components/cash-sheets/CashSheetFilterBar'
import CashSheetDraftBanner from '../components/cash-sheets/CashSheetDraftBanner'
import SheetTabs from '../components/cash-sheets/SheetTabs'
import { SHEET_KINDS } from '../components/cash-sheets/kinds'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { emptyFilter, filterParams, isFiltered } from '../lib/cashSheetFilters'
import { formatCurrency, formatDateTime, formatNumber } from '../lib/format'
import { formatPaymentDay } from '../lib/paymentDate'

const COLUMNS = ['date', 'lines', 'total', 'user', 'savedAt']

// Saved sheets of customers or suppliers, newest first, like the orders list: pick a date, open the exact sheet.
export default function CashSheets({ of }) {
    const { t, lang, dir } = useTranslation()
    const { path, queryKey } = SHEET_KINDS[of]
    const { showToast } = useToast()
    const navigate = useNavigate()
    const [filter, setFilter] = useState(emptyFilter)
    const [page, setPage] = useState(1)

    const { data, isLoading, isError } = useQuery({
        queryKey: [queryKey, { filter, page }],
        queryFn: () => api.get(path, { params: filterParams(filter, page) }).then(res => res.data),
        placeholderData: keepPreviousData,
    })

    useEffect(() => {
        if (isError) showToast(t('cashSheet.previous.loadFailed'), 'error')
    }, [isError, showToast, t])

    const changeFilter = (next) => {
        setFilter(next)
        setPage(1)
    }

    const sheets = data?.data || []
    const lastPage = data?.meta?.last_page || 1
    const PrevIcon = dir === 'rtl' ? ChevronRight : ChevronLeft
    const NextIcon = dir === 'rtl' ? ChevronLeft : ChevronRight

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <h2 className="text-2xl font-bold text-white">{t('cashSheet.previous.title')}</h2>
                <button
                    onClick={() => navigate(`${path}/create`)}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                    {t('cashSheet.previous.newSheet')}
                </button>
            </div>

            <SheetTabs of={of}>
                <CashSheetDraftBanner of={of} />

                <div className="mb-4">
                    <CashSheetFilterBar filter={filter} onChange={changeFilter} />
                </div>

                {isLoading ? <LoadingSpinner /> : (
                    <div className="border border-gray-800 rounded-lg overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-800">
                                <tr>
                                    {COLUMNS.map(column => (
                                        <th key={column} className="px-4 py-3 text-start text-xs font-medium text-gray-400 tracking-wider">
                                            {t(`cashSheet.previous.columns.${column}`)}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {sheets.map(sheet => (
                                    <tr
                                        key={sheet.id}
                                        onClick={() => navigate(`${path}/${sheet.id}`)}
                                        className="hover:bg-gray-800/50 cursor-pointer transition-colors"
                                    >
                                        <td className="px-4 py-3 text-white text-sm">{formatPaymentDay(sheet.sheet_date, lang)}</td>
                                        <td className="px-4 py-3 text-gray-300 text-sm">{formatNumber(sheet.lines_count)}</td>
                                        <td className="px-4 py-3 text-white text-sm font-medium">{formatCurrency(sheet.total, lang)}</td>
                                        <td className="px-4 py-3 text-gray-400 text-sm">{sheet.user?.name}</td>
                                        <td className="px-4 py-3 text-gray-400 text-sm">{formatDateTime(sheet.created_at, lang)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {sheets.length === 0 && (
                            <p className="text-gray-500 text-sm py-8 text-center">
                                {isFiltered(filter) ? t('cashSheet.previous.empty') : t('cashSheet.previous.emptyAll')}
                            </p>
                        )}
                    </div>
                )}
            </SheetTabs>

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
