import { useTranslation } from '../i18n/useTranslation'

// Under the sheet: why it is locked (no clear reply) and the one button that saves or retries it.
export default function CashSheetSaveBar({ sheet, count, message, disabled, onSave }) {
    const { t } = useTranslation()
    const uncertain = sheet.status === 'uncertain'

    const label = sheet.status === 'saving' ? t('cashSheet.saving')
        : uncertain ? t('cashSheet.retry')
        : t('cashSheet.saveAll', { count })

    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3 mt-4">
            {uncertain && <p className="text-yellow-400 text-sm">{t('cashSheet.uncertain')}</p>}
            {message && <p className="text-red-400 text-sm">{message}</p>}
            <button
                type="button"
                onClick={onSave}
                disabled={disabled}
                className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
            >
                {label}
            </button>
        </div>
    )
}
