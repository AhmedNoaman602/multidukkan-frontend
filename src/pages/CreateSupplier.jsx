import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import BackButton from '../components/BackButton'
import SupplierFormFields from '../components/SupplierFormFields'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { nextFieldOnShiftEnter } from '../lib/formKeys'

export default function CreateSupplier() {
    const [saving, setSaving] = useState(false)
    const [form, setForm] = useState({
        code: '', name: '', phone: '', address: '', area: '', notes: ''
    })
    const navigate = useNavigate()
    const { showToast } = useToast()
    const { t } = useTranslation()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        try {
            await api.post('/suppliers', { ...form, code: form.code || null })
            navigate('/suppliers')
            showToast(t('suppliers.create.created'), 'success')
        } catch (err) {
            showToast(err.response?.data?.message || t('suppliers.create.createFailed'), 'error')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div>
            <div className="flex items-center gap-4 mb-6">
                <BackButton label={t('suppliers.create.backToSuppliers')} to="/suppliers" />
                <h2 className="text-2xl font-bold text-white">{t('suppliers.create.title')}</h2>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <form onSubmit={handleSubmit} onKeyDown={nextFieldOnShiftEnter} className="space-y-5">
                    <SupplierFormFields form={form} setForm={setForm} showCodeHint />

                    <div className="flex items-center gap-3 pt-2">
                        <button
                            id="save-supplier"
                            type="submit"
                            disabled={saving}
                            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                            {saving ? t('common.saving') : t('suppliers.create.submit')}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate('/suppliers')}
                            className="px-6 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium rounded-lg transition-colors"
                        >
                            {t('common.cancel')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
