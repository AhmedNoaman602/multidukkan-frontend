import { useTranslation } from '../../i18n/useTranslation'
import { formatCurrency, formatDate, formatIdentifier } from '../../lib/format'
import { lastChanges } from '../../lib/receipts'

// What the last correction changed, one line per field. Nothing for a payment that was never corrected.
export default function LastChange({ receipt }) {
    const { t, lang } = useTranslation()

    const show = {
        amount: value => formatCurrency(value, lang),
        method: value => t(`enums.paymentMethod.${value}`),
        reference: value => (value ? formatIdentifier(value) : t('customers.receipts.noReference')),
    }

    return lastChanges(receipt).map(({ field, from, to }) => (
        <p key={field} className="text-xs text-gray-400">
            {t('customers.receipts.change', {
                from: show[field](from),
                to: show[field](to),
                name: receipt.edited.by,
                date: formatDate(receipt.edited.at, lang),
            })}
        </p>
    ))
}
