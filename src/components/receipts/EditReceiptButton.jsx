import { useTranslation } from '../../i18n/useTranslation'
import { KINDS } from './kinds'

// Edit, or why this payment can't be corrected. Nothing for someone who isn't allowed to.
export default function EditReceiptButton({ of, receipt, onEdit }) {
    const { t } = useTranslation()

    if (!receipt?.can_edit) return null

    if (receipt.edit_blocked) {
        return <span className="text-xs text-gray-500">{t(KINDS[of].blocked(receipt))}</span>
    }

    return (
        <button type="button" onClick={() => onEdit(receipt)}
            className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-lg transition-colors">
            {t('common.edit')}
        </button>
    )
}
