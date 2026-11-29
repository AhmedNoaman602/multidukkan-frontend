import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import { useTranslation } from '../i18n/useTranslation'
import { formatCode, formatDate, formatIdentifier } from '../lib/format'
import AmountInWords from '../components/invoice/AmountInWords'
import InvoiceItemsTable from '../components/invoice/InvoiceItemsTable'
import InvoiceTotals from '../components/invoice/InvoiceTotals'

export default function PurchaseOrderInvoice() {
    const { id } = useParams()
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const { t, lang } = useTranslation()

    const { data: order, isLoading, isError } = useQuery({
        queryKey: ['purchase-orders', id],
        queryFn: () => api.get(`/purchase-orders/${id}`).then(res => res.data.data),
    })

    if (isLoading) return (
        <div className="flex items-center justify-center min-h-screen bg-white">
            <LoadingSpinner />
        </div>
    )

    if (isError || !order) return (
        <div className="flex items-center justify-center min-h-screen bg-white">
            <p className="text-red-500">{isError ? t('purchaseOrders.invoice.loadFailed') : t('purchaseOrders.invoice.notFound')}</p>
        </div>
    )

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

            {/* Buttons — hidden on print */}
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

            {/* Invoice */}
<div className="invoice-wrapper max-w-2xl mx-auto bg-white shadow-lg rounded-lg p-10 mb-10 text-gray-900">

                {/* Header */}
                <div className="flex items-start justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{user.business_name}</h1>
                    </div>
                    <div className="text-end">
                        <p className="text-2xl font-bold text-gray-900">{t('purchaseOrders.invoice.heading')}</p>
                        <p className="text-gray-500 text-sm mt-1">{formatIdentifier(`#${order.invoice_number}`)}</p>
                    </div>
                </div>

                <hr className="border-gray-200 mb-6" />

                {/* Supplier + Date */}
                <div className="flex justify-between mb-8">
                    <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{t('common.supplier')}</p>
                        <p className="text-gray-900 font-semibold">{order.supplier_name}</p>
                        {order.supplier_phone && (
                            <p className="text-gray-500 text-sm">{formatCode(order.supplier_phone)}</p>
                        )}
                    </div>
                    <div className="text-end">
                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{t('common.date')}</p>
                        <p className="text-gray-900 text-sm">
                            {formatDate(order.created_at, lang)}
                        </p>
                        <div className="mt-2">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                                order.status === 'paid'
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-red-100 text-red-700'
                            }`}>
                                {t(`enums.orderStatus.${order.status}`)}
                            </span>
                        </div>
                    </div>
                </div>

                <InvoiceItemsTable items={order.items} />

                <InvoiceTotals rows={[
                    { label: t('orders.subtotal'), amount: order.subtotal },
                    { label: t('common.total'), amount: order.total, strong: true },
                    ...(order.status === 'unpaid' && order.amount_remaining > 0
                        ? [{ label: t('orders.detail.amountDue'), amount: order.amount_remaining, tone: 'text-red-700' }]
                        : []),
                ]} />

                <AmountInWords amount={order.total} />

                {/* Footer */}
                <div className="border-t border-gray-200 mt-8 pt-4 text-center">
                    <p className="text-gray-400 text-xs">{user.business_name}</p>
                </div>

            </div>
        </>
    )
}
