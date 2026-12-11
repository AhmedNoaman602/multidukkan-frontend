import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import BackButton from '../components/BackButton'
import { useTranslation } from '../i18n/useTranslation'
import { codeBoxClass, codeInput, displayIdentifier, phoneInput } from '../lib/identifierInput'

export default function CreateSupplier() {
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [form, setForm] = useState({
        code: '', name: '', phone: '', address: '', area: '', notes: ''
    })
    const navigate = useNavigate()
    const { t } = useTranslation()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        setError('')
        try {
            await api.post('/suppliers', {
                ...form,

            })
            navigate('/suppliers')
        } catch (err) {
            setError(err.response?.data?.message || t('suppliers.create.createFailed'))
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="">
            <div className="flex items-center gap-4 mb-6">
                <BackButton label={t('suppliers.create.backToSuppliers')} to="/suppliers"/>
                <h2 className="text-2xl font-bold text-white">{t('suppliers.create.title')}</h2>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg mb-6 text-sm">
                    {error}
                </div>
            )}

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">{t('common.code')}</label>
                        <input
                            value={displayIdentifier(form.code)}
                            onChange={(e) => setForm({ ...form, code: codeInput(e.target) })}
                            placeholder={t('suppliers.create.codeAuto')}
                            dir="ltr"
                            className={`w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm rtl:text-right placeholder:text-gray-500 ${codeBoxClass(form.code)}`}
                        />
                    </div>
                    <div className="sm:col-span-2">
                        <label className="block text-sm text-gray-400 mb-1">{t('common.name')}</label>
                        <input
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                        />
                    </div>
                    </div>

                    <div>
                        <label className="block text-sm text-gray-400 mb-1">{t('common.phone')}</label>
                        <input
                            value={displayIdentifier(form.phone)}
                            onChange={(e) => setForm({ ...form, phone: phoneInput(e.target) })}
                            dir="ltr"
                            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm rtl:text-right [unicode-bidi:bidi-override]"
                        />
                    </div>

                    <div className="col-span-2">
                        <label className="block text-sm text-gray-400 mb-1">{t('common.address')}</label>
                        <input
                            value={form.address}
                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                        />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-sm text-gray-400 mb-1">{t('common.notes')}</label>
                        <input
                            value={form.notes}
                            onChange={(e) => setForm({ ...form, notes: e.target.value })}
                            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-gray-400 mb-1">{t('common.area')}</label>
                        <input
                            value={form.area}
                            onChange={(e) => setForm({ ...form, area: e.target.value })}
                            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                        />
                    </div>
                    <div className="col-span-2 pt-2">
                        <button
                            id="save-supplier"
                            type="submit"
                            disabled={saving}
                            className="px-6 py-2.5 bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                            {saving ? t('common.saving') : t('suppliers.create.submit')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}