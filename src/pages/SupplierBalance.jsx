import { useState, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import BackButton from '../components/BackButton'
import HistoryTable from '../components/balance/HistoryTable'
import OrdersTable from '../components/balance/OrdersTable'
import SupplierPaymentsTable from '../components/balance/SupplierPaymentsTable'
import SupplierProductsTable from '../components/balance/SupplierProductsTable'
import SupplierRefundsTable from '../components/balance/SupplierRefundsTable'
import SupplierReturnsTable from '../components/balance/SupplierReturnsTable'
import PaySupplierModal from '../components/PaySupplierModal'
import ReverseSupplierPaymentModal from '../components/ReverseSupplierPaymentModal'
import SupplierRefundModal from '../components/SupplierRefundModal'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { formatCurrency } from '../lib/format'

export default function SupplierBalance() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { showToast } = useToast()
    const { t, lang } = useTranslation()
    const [reverseModal, setReverseModal] = useState(false)
    const [paymentModal, setPaymentModal] = useState(false)
    const [refundModal, setRefundModal] = useState(false)
    const queryClient = useQueryClient()

    const { data: bundle, isLoading, isError } = useQuery({
        queryKey: ['suppliers', id, 'balance'],
        queryFn: () => Promise.all([
            api.get(`/suppliers/${id}/summary`),
            api.get('/products?per_page=all'),
        ]).then(([res, productRes]) => {
            const d = res.data
            return {
                balance: {
                    balance: d.balance,
                    available_credit: d.available_credit ?? 0,
                    supplier_name: d.supplier_name,
                },
                returns: d.returns || [],
                refunds: d.refunds || [],
                purchaseOrders: d.purchase_orders,
                attachedProducts: d.products,
                payments: d.payments || [],
                allProducts: productRes.data.data || [],
            }
        }),
    })

    const invalidateBalance = () => queryClient.invalidateQueries({ queryKey: ['suppliers', id] })

    useEffect(() => {
        if (isError) showToast(t('suppliers.balance.loadFailed'), 'error')
    }, [isError, showToast, t])

    if (isLoading) return <LoadingSpinner />
    if (isError || !bundle) return null
    const { balance, purchaseOrders, attachedProducts, payments, allProducts, returns, refunds } = bundle
    const availableCredit = Number(balance.available_credit)
    const isOwed = balance.balance > 0
    const isOverpaid = balance.balance < 0

    const unpaidOrders = purchaseOrders
        .filter(o => o.status === 'unpaid')
        .sort((a, b) => a.id - b.id)

    // Credit-paid rows are undone by cancelling their purchase order, and return offsets belong
    // to their return: neither is reversed by hand.
    const reversiblePayments = payments.filter(p => p.method !== 'credit' && p.method !== 'return_offset')

    const ordersWithPayments = purchaseOrders.filter(o =>
        reversiblePayments.some(p => p.purchase_order_id === o.id)
    )

    if (reversiblePayments.some(p => p.purchase_order_id === null)) {
        ordersWithPayments.push({
            id: 0,
            invoice_number: t('suppliers.balance.advancePayment'),
            total: reversiblePayments.filter(p => p.purchase_order_id === null).reduce((sum, p) => sum + Number(p.amount), 0),
        })
    }

    return (
        <div className="max-w-4xl pb-24">
            <div className="flex justify-between items-center mb-4">
                <BackButton label={t('suppliers.create.backToSuppliers')} to="/suppliers" />
                <h2 className="text-2xl font-bold text-white">{balance.supplier_name}</h2>
            </div>

            {/* Balance card */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-gray-400 text-sm mb-1">{t('customers.balance.currentBalance')}</p>
                        <p className={`text-4xl font-bold ${isOwed ? 'text-red-400' : isOverpaid ? 'text-yellow-400' : 'text-gray-400'}`}>
                            {formatCurrency(Math.abs(balance.balance), lang)}
                        </p>
                        <p className={`text-sm mt-1 ${isOwed ? 'text-red-400' : isOverpaid ? 'text-yellow-400' : 'text-green-400'}`}>
                            {isOwed ? t('suppliers.balance.statusOwed') : isOverpaid ? t('suppliers.balance.statusOverpaid') : t('customers.balance.statusSettled')}
                        </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                        <div className="flex gap-2">
                            <button
                                onClick={() => navigate(`/suppliers/${id}/statement`)}
                                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white text-sm font-medium rounded-lg transition-colors"
                            >
                                {t('suppliers.statement.open')}
                            </button>
                            <button
                                onClick={() => setReverseModal(true)}
                                disabled={reversiblePayments.length === 0}
                                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
                            >
                                {t('suppliers.balance.reversePayment')}
                            </button>
                            <button
                                onClick={() => setRefundModal(true)}
                                disabled={availableCredit <= 0}
                                title={availableCredit <= 0 ? t('suppliers.refunds.noCredit') : undefined}
                                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
                            >
                                {t('suppliers.refunds.open')}
                            </button>
                            <button
                                onClick={() => setPaymentModal(true)}
                                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
                            >
                                {t('suppliers.balance.payToSupplier')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <SupplierProductsTable
                supplierId={id}
                supplierName={balance.supplier_name}
                products={attachedProducts}
                allProducts={allProducts}
                onChange={invalidateBalance}
            />

            <OrdersTable key={`orders-${id}`} of="suppliers" orders={purchaseOrders} />

            <SupplierPaymentsTable key={`payments-${id}`} payments={payments} />

            <SupplierReturnsTable returns={returns} />

            <SupplierRefundsTable refunds={refunds} onChange={invalidateBalance} />

            <h3 className="text-white font-semibold mb-4">{t('common.transactionHistory')}</h3>
            <HistoryTable key={id} of="suppliers" id={id} />

            {refundModal && (
                <SupplierRefundModal
                    supplierId={id}
                    availableCredit={availableCredit}
                    onClose={() => setRefundModal(false)}
                    onSuccess={() => { setRefundModal(false); invalidateBalance() }}
                />
            )}

            <ReverseSupplierPaymentModal
                open={reverseModal}
                onClose={() => setReverseModal(false)}
                orders={ordersWithPayments}
                payments={reversiblePayments}
                onSuccess={invalidateBalance}
            />

            <PaySupplierModal
                open={paymentModal}
                supplierId={id}
                unpaidOrders={unpaidOrders}
                onClose={() => setPaymentModal(false)}
                onSuccess={() => { setPaymentModal(false); invalidateBalance() }}
            />
        </div>
    )
}
