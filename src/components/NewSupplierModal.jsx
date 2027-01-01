import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useQueryClient } from '@tanstack/react-query'
import api from '../api/axios'
import Modal from './Modal'
import SupplierFormFields from './SupplierFormFields'
import DraftNotice from './DraftNotice'
import { useModalDraft } from '../hooks/useModalDraft'
import { useToast } from '../hooks/useToast'
import { useTranslation } from '../i18n/useTranslation'
import { nextFieldOnShiftEnter } from '../lib/formKeys'

const EMPTY = { code: '', name: '', phone: '', address: '', area: '', notes: '' }

// Adds a supplier without leaving the page; onCreated receives the saved supplier. Mount it only
// while open. Portalled to <body> and stopping the submit, because every caller sits inside a <form>.
export default function NewSupplierModal({ initialName = '', onClose, onCreated }) {
    const { t } = useTranslation()
    const { showToast } = useToast()
    const queryClient = useQueryClient()
    const name = initialName.trim()
    const [form, setForm, draft] = useModalDraft(`newSupplier:${name}`, { ...EMPTY, name })
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        e.stopPropagation()
        if (saving) return
        setSaving(true)
        setError('')
        try {
            const res = await api.post('/suppliers', { ...form, code: form.code || null })
            queryClient.invalidateQueries({ queryKey: ['suppliers'] })
            showToast(t('suppliers.create.created'), 'success')
            draft.clear()
            onCreated(res.data.data)
        } catch (err) {
            setError(err.response?.data?.message || t('suppliers.create.createFailed'))
        } finally {
            setSaving(false)
        }
    }

    return createPortal(
        <Modal open onClose={onClose} title={t('suppliers.create.title')} error={error} maxWidth="max-w-2xl">
            <DraftNotice draft={draft} />
            <form onSubmit={handleSubmit} onKeyDown={nextFieldOnShiftEnter} className="space-y-5">
                <SupplierFormFields form={form} setForm={setForm} showCodeHint autoFocusCode />
                <div className="flex items-center gap-3 pt-2">
                    <button
                        type="submit"
                        disabled={saving}
                        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                        {saving ? t('common.saving') : t('suppliers.create.submit')}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium rounded-lg transition-colors"
                    >
                        {t('common.cancel')}
                    </button>
                </div>
            </form>
        </Modal>,
        document.body,
    )
}
