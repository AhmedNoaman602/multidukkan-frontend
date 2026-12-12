import { useTranslation } from '../i18n/useTranslation'
import { codeBoxClass, codeInput, displayIdentifier, phoneInput } from '../lib/identifierInput'

const inputClass = 'w-full px-3 py-2.5 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm'

// The customer fields shared by the create page and the "+ New" modal of the customer picker.
export default function CustomerFormFields({ form, setForm, autoFocusCode = false }) {
    const { t } = useTranslation()
    const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

    return (
        <>
            {/* Code + Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm text-gray-400 mb-1.5">{t('common.code')}</label>
                    <input
                        value={displayIdentifier(form.code)}
                        onChange={e => setForm({ ...form, code: codeInput(e.target) })}
                        autoFocus={autoFocusCode}
                        placeholder={t('customers.form.codePlaceholder')}
                        dir="ltr"
                        className={`${inputClass} rtl:text-right ${codeBoxClass(form.code)}`}
                    />
                    <p className="text-gray-500 text-xs mt-1">{t('customers.form.codeHint')}</p>
                </div>

                <div>
                    <label className="block text-sm text-gray-400 mb-1.5">
                        {t('common.name')} <span className="text-red-400">*</span>
                    </label>
                    <input
                        value={form.name}
                        onChange={set('name')}
                        required
                        placeholder={t('customers.form.namePlaceholder')}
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
                        placeholder={t('customers.form.phonePlaceholder')}
                        dir="ltr"
                        className={`${inputClass} rtl:text-right [unicode-bidi:bidi-override]`}
                    />
                </div>

                <div>
                    <label className="block text-sm text-gray-400 mb-1.5">{t('common.area')}</label>
                    <input
                        value={form.area}
                        onChange={set('area')}
                        placeholder={t('customers.form.areaPlaceholder')}
                        className={inputClass}
                    />
                </div>
            </div>

            {/* Address (full width) */}
            <div>
                <label className="block text-sm text-gray-400 mb-1.5">{t('common.address')}</label>
                <input
                    value={form.address}
                    onChange={set('address')}
                    placeholder={t('customers.form.addressPlaceholder')}
                    className={inputClass}
                />
            </div>

            {/* Price Tier */}
            <div>
                <label className="block text-sm text-gray-400 mb-2">{t('customers.priceTier')}</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    {['default', 'a', 'b', 'c', 'd', 'e'].map(tier => (
                        <button
                            key={tier}
                            type="button"
                            onClick={() => setForm({ ...form, price_tier: tier })}
                            className={`py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                form.price_tier === tier
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                            }`}
                        >
                            {t(`enums.priceTier.${tier}`)}
                        </button>
                    ))}
                </div>
            </div>
        </>
    )
}
