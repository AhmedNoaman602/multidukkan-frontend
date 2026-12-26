import { useTranslation } from '../../i18n/useTranslation'

// Edit, or why this payment can't be corrected. Nothing for someone who isn't allowed to.
export default function EditReceiptButton({ receipt, onEdit }) {
    const { t } = useTranslation()

    if (!receipt?.can_edit) return null

    if (receipt.edit_blocked) {
        return <span className="text-xs text-gray-500">{t(`customers.receipts.blocked.${receipt.edit_blocked}`)}</span>
    }

    return (
        <button type="button" onClick={() => onEdit(receipt)}
            className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-lg transition-colors">
            {t('common.edit')}
        </button>
    )
}
