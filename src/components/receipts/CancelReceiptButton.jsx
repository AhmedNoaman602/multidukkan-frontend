import { useTranslation } from '../../i18n/useTranslation'
import { isCancelled } from '../../lib/receipts'

// Only payments to suppliers can be cancelled, and only once.
export default function CancelReceiptButton({ of, receipt, onCancel }) {
    const { t } = useTranslation()

    if (of !== 'suppliers' || !receipt.can_edit || isCancelled(receipt)) return null

    return (
        <button type="button" onClick={() => onCancel(receipt)}
            className="px-3 py-1.5 border border-orange-500/40 hover:bg-orange-500/10 text-orange-400 text-sm rounded-lg transition-colors">
            {t('suppliers.receipts.cancel.title')}
        </button>
    )
}
