import { useTranslation } from '../i18n/useTranslation'

// Shown in a modal that opened with what was typed before, so it never comes back silently.
export default function DraftNotice({ draft }) {
    const { t } = useTranslation()
    if (!draft.restored) return null

    // Leaves the cursor in the modal's first box, ready to type.
    const startOver = (e) => {
        const firstBox = e.currentTarget.closest('[data-modal-overlay]')?.querySelector('input:not([type="date"])')
        draft.clear()
        setTimeout(() => { firstBox?.focus(); firstBox?.select() }, 0)
    }

    return (
        <div role="status" className="mb-4 px-4 py-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg flex items-center justify-between gap-3">
            <p className="text-sm text-yellow-200">{t('common.draftBar.restored')}</p>
            <button type="button" onClick={startOver}
                className="shrink-0 px-3 py-1.5 text-sm rounded-lg border border-gray-600 text-gray-200 hover:bg-gray-800">
                {t('common.draftBar.startOver')}
            </button>
        </div>
    )
}
