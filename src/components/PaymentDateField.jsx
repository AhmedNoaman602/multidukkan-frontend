import { useTranslation } from '../i18n/useTranslation'
import { useUser } from '../hooks/useUser'
import { formatPaymentDay, paidOnFor, todayDate } from '../lib/paymentDate'

// The limits come from /me (the server's PaymentDate rule). Without them, no date is shown and today is used.
export default function PaymentDateField({ value, onChange, disabled = false }) {
    const { t, lang } = useTranslation()
    const limits = useUser().payment_dates

    if (!limits?.can_pick_past) return null

    return (
        <div>
            <label className="block text-sm text-gray-400 mb-1">{t('common.paymentDate.label')}</label>
            <input
                type="date"
                value={value}
                min={limits.earliest ?? undefined}
                max={todayDate()}
                disabled={disabled}
                onChange={e => onChange(e.target.value || todayDate())}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm disabled:opacity-50"
            />
            {paidOnFor(value) && (
                <p className="text-xs text-yellow-400 mt-1">
                    {t('common.paymentDate.recordedOn', { date: formatPaymentDay(value, lang) })}
                </p>
            )}
        </div>
    )
}
