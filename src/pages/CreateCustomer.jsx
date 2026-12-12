import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import BackButton from '../components/BackButton'
import CustomerFormFields from '../components/CustomerFormFields'
import {useToast} from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { nextFieldOnShiftEnter } from '../lib/formKeys'

export default function CreateCustomer() {
    const [saving, setSaving] = useState(false)
const {showToast} = useToast()
const { t } = useTranslation()
 const [form, setForm] = useState({
        code: '',
        name: '',
        phone: '',
        area: '',
        address: '',
        price_tier: 'default'
    })
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        try {
            await api.post('/customers', {
                ...form,
                code: form.code || null,
            })
            navigate('/customers')
            showToast(t('customers.create.created'), 'success')
        } catch (err) {
            showToast(err.response?.data?.message || t('customers.create.createFailed'), 'error')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div>
            <div className="flex items-center gap-4 mb-6">
                <BackButton label={t('customers.create.backToCustomers')} to="/customers" />
                <h2 className="text-2xl font-bold text-white">{t('customers.create.title')}</h2>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <form onSubmit={handleSubmit} onKeyDown={nextFieldOnShiftEnter} className="space-y-5">
                    <CustomerFormFields form={form} setForm={setForm} />

                    {/* Submit */}
                    <div className="flex items-center gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                            {saving ? t('common.saving') : t('customers.create.submit')}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate('/customers')}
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
