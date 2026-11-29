import { useState } from 'react'
import api from '../api/axios'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'

export default function StaffCashRefundsSwitch() {
    const { t } = useTranslation()
    const { showToast } = useToast()
    const [enabled, setEnabled] = useState(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        return user.staff_cash_refunds_enabled !== false
    })
    const [saving, setSaving] = useState(false)

    const toggle = async () => {
        const next = !enabled
        setSaving(true)
        try {
            const res = await api.patch('/tenant/settings', { staff_cash_refunds_enabled: next })
            const saved = res.data.data.staff_cash_refunds_enabled
            setEnabled(saved)

            const user = JSON.parse(localStorage.getItem('user') || '{}')
            localStorage.setItem('user', JSON.stringify({ ...user, staff_cash_refunds_enabled: saved }))

            showToast(t(saved ? 'settings.staffCashRefunds.turnedOn' : 'settings.staffCashRefunds.turnedOff'), 'success')
        } catch (err) {
            showToast(err.response?.data?.message || t('settings.staffCashRefunds.saveFailed'), 'error')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-start justify-between gap-4">
            <div>
                <p className="text-white font-medium">{t('settings.staffCashRefunds.title')}</p>
                <p className="text-gray-400 text-sm mt-1">
                    {t(enabled ? 'settings.staffCashRefunds.onDescription' : 'settings.staffCashRefunds.offDescription')}
                </p>
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={enabled}
                aria-label={t('settings.staffCashRefunds.title')}
                onClick={toggle}
                disabled={saving}
                className={`relative shrink-0 w-11 h-6 rounded-full transition-colors disabled:opacity-50 ${enabled ? 'bg-green-600' : 'bg-gray-700'}`}
            >
                <span
                    className={`absolute top-0.5 start-0.5 w-5 h-5 rounded-full bg-white transition-transform ${enabled ? 'translate-x-5 rtl:-translate-x-5' : ''}`}
                />
            </button>
        </div>
    )
}
