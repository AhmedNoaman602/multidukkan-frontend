import { useTranslation } from '../i18n/useTranslation'
import { formatCurrency, formatNumber } from '../lib/format'
import { methodTotals, sheetTotal } from '../lib/cashSheet'

function Stat({ label, value }) {
    return (
        <div className="bg-gray-800/60 rounded-lg px-3 py-2">
            <p className="text-gray-400 text-xs">{label}</p>
            <p className="text-white font-semibold">{value}</p>
        </div>
    )
}

// Live count, total and one total per method, so the sheet can be checked against the cash in hand.
export default function CashSheetTotals({ rows }) {
    const { t } = useTranslation()

    return (
        <div className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-2 my-3">
            <Stat label={t('cashSheet.count')} value={formatNumber(rows.length)} />
            <Stat label={t('cashSheet.total')} value={formatCurrency(sheetTotal(rows))} />
            {methodTotals(rows).map(({ method, total }) => (
                <Stat key={method} label={t(`enums.paymentMethod.${method}`)} value={formatCurrency(total)} />
            ))}
        </div>
    )
}
