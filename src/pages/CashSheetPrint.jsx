import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import AmountInWords from '../components/invoice/AmountInWords'
import InvoiceTotals from '../components/invoice/InvoiceTotals'
import PrintedSheetTable from '../components/cash-sheets/PrintedSheetTable'
import { SHEET_KINDS, countedLines } from '../components/cash-sheets/kinds'
import { useToast } from '../hooks/useToast'
import { useUser } from '../hooks/useUser'
import { useTranslation } from '../i18n/useTranslation'
import { methodTotals, sheetTotal } from '../lib/cashSheet'
import { formatDateTime, formatNumber } from '../lib/format'
import { formatPaymentDay } from '../lib/paymentDate'

// The printed paper for one saved sheet, in the same style as the return slip. Cancelled payments are left out.
export default function CashSheetPrint({ of }) {
    const { id } = useParams()
    const { showToast } = useToast()
    const { t, lang } = useTranslation()
    const user = useUser()
    const { path, queryKey, printTitle, readLine } = SHEET_KINDS[of]

    const { data: sheet, isLoading, isError } = useQuery({
        queryKey: [queryKey, id],
        queryFn: () => api.get(`${path}/${id}`).then(res => res.data.data),
    })

    useEffect(() => {
        if (isError) showToast(t('cashSheet.saved.loadFailed'), 'error')
    }, [isError, showToast, t])

    if (isLoading) return (
        <div className="flex items-center justify-center min-h-screen bg-white">
            <LoadingSpinner />
        </div>
    )

    if (!sheet) return (
        <div className="flex items-center justify-center min-h-screen bg-white">
            <p className="text-red-500">{t('cashSheet.saved.loadFailed')}</p>
        </div>
    )

    const lines = countedLines(sheet.lines.map(readLine))
    const totals = [
        ...methodTotals(lines).map(({ method, total }) => ({ label: t(`enums.paymentMethod.${method}`), amount: total })),
        { label: t('cashSheet.total'), amount: sheetTotal(lines), strong: true },
    ]

    return (
        <>
            <style>{`
    @media print {
        .no-print { display: none !important; }
        body { background: white !important; }
        .invoice-wrapper { box-shadow: none !important; }
        .invoice-grid, .invoice-grid * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .invoice-grid thead { display: table-header-group; }
        .invoice-grid tr { break-inside: avoid; }
    }
    body {
        background: #d7dbe4ff !important;
        color: #111827 !important;
    }
`}</style>

            <div className="no-print flex justify-center pt-6 pb-2 gap-3">
                <button
                    onClick={() => window.close()}
                    className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-medium rounded-lg transition-colors"
                >
                    {t('common.closeWindow')}
                </button>
                <button
                    onClick={() => window.print()}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                    {t('common.printOrSavePdf')}
                </button>
            </div>

            <div className="invoice-wrapper max-w-2xl mx-auto bg-white shadow-lg rounded-lg p-10 mb-10 text-gray-900">
                <div className="flex items-start justify-between mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">{user.business_name}</h1>
                    <div className="text-end">
                        <p className="text-2xl font-bold text-gray-900">{t(printTitle)}</p>
                        <p className="text-gray-700 text-sm mt-1">{formatPaymentDay(sheet.sheet_date, lang)}</p>
                    </div>
                </div>

                <hr className="border-gray-200 mb-4" />

                <div className="flex justify-between gap-6 mb-6 text-sm">
                    <p className="text-gray-500">
                        {t('cashSheet.saved.enteredBy', { name: sheet.user?.name ?? '—', time: formatDateTime(sheet.created_at, lang) })}
                    </p>
                    <p className="text-gray-900 font-medium">
                        {t('cashSheet.print.count', { count: formatNumber(lines.length) })}
                    </p>
                </div>

                <PrintedSheetTable of={of} lines={lines} />

                <InvoiceTotals rows={totals} />
                <AmountInWords amount={sheetTotal(lines)} />

                <div className="border-t border-gray-200 mt-8 pt-4 text-center">
                    <p className="text-gray-400 text-xs">{user.business_name}</p>
                </div>
            </div>
        </>
    )
}
