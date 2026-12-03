import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import { useTranslation } from '../i18n/useTranslation'
import { formatCode, formatDate, formatIdentifier } from '../lib/format'
import AmountInWords from '../components/invoice/AmountInWords'
import InvoiceItemsTable from '../components/invoice/InvoiceItemsTable'
import InvoiceTotals from '../components/invoice/InvoiceTotals'

export default function SupplierReturnSlip() {
    const { id } = useParams()
    const { t, lang } = useTranslation()

    let user = {}
    try { user = JSON.parse(localStorage.getItem('user') || '{}') } catch { user = {} }

    const { data: ret, isLoading, isError } = useQuery({
        queryKey: ['supplier-returns', id],
        queryFn: () => api.get(`/supplier-returns/${id}`).then(res => res.data.data),
    })

    if (isLoading) return (
        <div className="flex items-center justify-center min-h-screen bg-white">
            <LoadingSpinner />
        </div>
    )

    if (isError || !ret) return (
        <div className="flex items-center justify-center min-h-screen bg-white">
            <p className="text-red-500">{t('supplierReturns.slip.loadFailed')}</p>
        </div>
    )

    const items = ret.items.map(item => ({
        product_name: item.product_name,
        quantity:     item.quantity,
        unit_label:   item.unit_name,
        unit_price:   Number(item.line_amount) / item.quantity,
        total:        item.line_amount,
    }))

    const settlement = [
        ...(ret.offsets ?? []).map(offset => ({
            label:  t('supplierReturns.slip.offPurchase', { number: formatIdentifier(offset.invoice_number) }),
            amount: offset.amount,
        })),
        Number(ret.credit_amount) > 0 && { label: t('supplierReturns.totals.credit'), amount: ret.credit_amount },
        Number(ret.cash_amount) > 0 && { label: t('supplierReturns.totals.cash'), amount: ret.cash_amount },
    ].filter(Boolean)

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
                <div className="flex items-start justify-between mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">{user.business_name}</h1>
                    <div className="text-end">
                        <p className="text-2xl font-bold text-gray-900">{t('supplierReturns.slip.title')}</p>
                        <p className="text-gray-500 text-sm mt-1">{formatIdentifier(`#${ret.return_number}`)}</p>
                    </div>
                </div>

                <hr className="border-gray-200 mb-6" />

                <div className="flex justify-between gap-6 mb-8">
                    <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{t('common.supplier')}</p>
                        <p className="text-gray-900 font-semibold">{ret.supplier?.name}</p>
                        {ret.supplier?.phone && <p className="text-gray-500 text-sm">{formatCode(ret.supplier.phone)}</p>}
                    </div>
                    <div className="text-end">
                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{t('common.date')}</p>
                        <p className="text-gray-900 text-sm">{formatDate(ret.return_date, lang)}</p>
                        <p className="text-xs text-gray-400 uppercase tracking-wider mt-3 mb-1">{t('supplierReturns.columns.purchaseOrder')}</p>
                        <p className="text-gray-900 text-sm">{formatIdentifier(`#${ret.invoice_number}`)}</p>
                    </div>
                </div>

                <InvoiceItemsTable items={items} />

                <InvoiceTotals rows={[{ label: t('supplierReturns.slip.total'), amount: ret.total_value, strong: true }]} />

                <AmountInWords amount={ret.total_value} />

                {settlement.length > 0 && (
                    <>
                        <p className="text-sm font-semibold text-gray-900 mb-2">{t('supplierReturns.slip.settledAs')}</p>
                        <InvoiceTotals rows={settlement} />
                    </>
                )}

                {ret.notes && <p className="text-sm text-gray-700 mt-6 whitespace-pre-line">{ret.notes}</p>}

                <div className="border-t border-gray-200 mt-8 pt-4 text-center">
                    <p className="text-gray-400 text-xs">{user.business_name}</p>
                </div>
            </div>
        </>
    )
}
