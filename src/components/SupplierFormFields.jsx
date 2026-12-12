import { useTranslation } from '../i18n/useTranslation'
import { codeBoxClass, codeInput, displayIdentifier, phoneInput } from '../lib/identifierInput'

const inputClass = 'w-full px-3 py-2.5 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm'

// The supplier fields shared by the create and edit pages, laid out like the customer form.
export default function SupplierFormFields({ form, setForm, showCodeHint = false, autoFocusCode = false }) {
    const { t } = useTranslation()
    const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

    return (
        <>
            {/* Code + Name */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                    <label className="block text-sm text-gray-400 mb-1.5">{t('common.code')}</label>
                    <input
                        value={displayIdentifier(form.code)}
                        onChange={e => setForm({ ...form, code: codeInput(e.target) })}
                        autoFocus={autoFocusCode}
                        placeholder={showCodeHint ? t('suppliers.form.codePlaceholder') : undefined}
                        dir="ltr"
                        className={`${inputClass} rtl:text-right ${codeBoxClass(form.code)}`}
                    />
                    {showCodeHint && <p className="text-gray-500 text-xs mt-1">{t('suppliers.form.codeHint')}</p>}
                </div>
                <div className="sm:col-span-2">
                    <label className="block text-sm text-gray-400 mb-1.5">
                        {t('common.name')} <span className="text-red-400">*</span>
                    </label>
                    <input
                        value={form.name}
                        onChange={set('name')}
                        required
                        placeholder={t('suppliers.form.namePlaceholder')}
                        className={inputClass}
                    />
                </div>
            </div>

            {/* Phone + Area */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm text-gray-400 mb-1.5">{t('common.phone')}</label>
                    <input
                        value={displayIdentifier(form.phone)}
                        onChange={e => setForm({ ...form, phone: phoneInput(e.target) })}
                        placeholder={t('suppliers.form.phonePlaceholder')}
                        dir="ltr"
                        className={`${inputClass} rtl:text-right [unicode-bidi:bidi-override]`}
                    />
                </div>
                <div>
                    <label className="block text-sm text-gray-400 mb-1.5">{t('common.area')}</label>
                    <input
                        value={form.area}
                        onChange={set('area')}
                        placeholder={t('suppliers.form.areaPlaceholder')}
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm text-gray-400 mb-1.5">{t('common.address')}</label>
                <input
                    value={form.address}
                    onChange={set('address')}
                    placeholder={t('suppliers.form.addressPlaceholder')}
                    className={inputClass}
                />
            </div>

            <div>
                <label className="block text-sm text-gray-400 mb-1.5">{t('common.notes')}</label>
                <input
                    value={form.notes}
                    onChange={set('notes')}
                    placeholder={t('suppliers.form.notesPlaceholder')}
                    className={inputClass}
                />
            </div>
        </>
    )
}
