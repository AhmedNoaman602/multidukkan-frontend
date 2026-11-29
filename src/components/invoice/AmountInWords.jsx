import { useTranslation } from '../../i18n/useTranslation'
import { amountInWordsAr, amountInWordsEn } from '../../lib/amountInWords'

export default function AmountInWords({ amount }) {
    const { lang } = useTranslation()

    return (
        <p className="mb-4 text-sm font-medium text-gray-900">
            {lang === 'ar' ? amountInWordsAr(amount) : amountInWordsEn(amount)}
        </p>
    )
}
