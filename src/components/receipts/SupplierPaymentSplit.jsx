import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatIdentifier } from '../../lib/format'

// Where a payment to a supplier went: the purchases it paid and the credit left over.
// Each of them can be cancelled alone, and a cancelled one stays on the list.
export default function SupplierPaymentSplit({ receipt }) {
    const { t } = useTranslation()

    return (
        <div className="max-w-sm space-y-1">
            {receipt.purchases.map(purchase => (
                <Piece key={purchase.payment_id} piece={purchase} labelColor="text-gray-400" amountColor="text-white"
                    label={t('cashSheet.saved.invoice', { number: formatIdentifier(purchase.invoice_number) })} />
            ))}
            {receipt.credit && (
                <Piece piece={receipt.credit} labelColor="text-green-400" amountColor="text-green-400"
                    label={t('suppliers.receipts.keptAsCredit')} />
            )}
        </div>
    )
}

function Piece({ piece, label, labelColor, amountColor }) {
    const { t, lang } = useTranslation()

    return (
        <div className="flex justify-between gap-3">
            <span className={`flex flex-wrap items-center gap-2 ${labelColor}`}>
                {label}
                {piece.cancelled && <span className="text-xs text-orange-400">{t('suppliers.receipts.pieceCancelled')}</span>}
            </span>
            <span className={piece.cancelled ? 'text-gray-400 line-through' : amountColor}>{formatCurrency(piece.amount, lang)}</span>
        </div>
    )
}
