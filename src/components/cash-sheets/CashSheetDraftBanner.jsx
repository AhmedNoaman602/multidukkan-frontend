import { Link } from 'react-router-dom'
import { useTranslation } from '../../i18n/useTranslation'
import { readDraft } from '../../lib/draft'
import { draftKey, readSheetDraft } from '../../lib/cashSheet'
import { formatNumber } from '../../lib/format'
import { todayDate } from '../../lib/paymentDate'
import { pluralForm } from '../../lib/receipts'
import { SHEET_KINDS } from './kinds'

// A sheet typed but not saved yet, above the saved ones, so it is never forgotten.
export default function CashSheetDraftBanner({ of }) {
    const { t, lang } = useTranslation()
    const { rows, sheet } = readSheetDraft(readDraft(draftKey(of)), todayDate())

    if (rows.length === 0) return null

    const uncertain = sheet.status === 'uncertain'

    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 px-4 py-3 rounded-xl border border-yellow-500/30 bg-yellow-500/10">
            <p className="text-yellow-300 text-sm">
                {uncertain
                    ? t('cashSheet.previous.draftUncertain')
                    : t(`cashSheet.previous.draft.${pluralForm(rows.length, lang)}`, { count: formatNumber(rows.length) })}
            </p>
            <Link
                to={`${SHEET_KINDS[of].path}/create`}
                className="px-3 py-1.5 bg-yellow-600 hover:bg-yellow-700 text-white text-sm font-medium rounded-lg transition-colors text-center"
            >
                {t('cashSheet.previous.continueDraft')}
            </Link>
        </div>
    )
}
