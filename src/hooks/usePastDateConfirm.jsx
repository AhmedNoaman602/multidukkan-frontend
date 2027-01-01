import { useState } from 'react'
import Modal from '../components/Modal'
import { useTranslation } from '../i18n/useTranslation'
import { formatNumber } from '../lib/format'
import { daysBack, formatPaymentDay, needsConfirm } from '../lib/paymentDate'

// A date more than 7 days back asks once before saving (it warns, it doesn't block): a wrong
// year typed by mistake would otherwise move the money into another month's report.
export function usePastDateConfirm() {
    const { t, lang } = useTranslation()
    const [pending, setPending] = useState(null)

    const guard = (date, save) => (needsConfirm(date) ? setPending({ date, save }) : save())

    const confirm = () => {
        const { save } = pending
        setPending(null)
        save()
    }

    const modal = (
        <Modal open={pending !== null} onClose={() => setPending(null)} title={t('common.paymentDate.confirmTitle')}>
            {pending && (
                <div className="space-y-4">
                    <p className="text-sm text-gray-300">
                        {t('common.paymentDate.confirmBody', {
                            date: formatPaymentDay(pending.date, lang),
                            days: formatNumber(daysBack(pending.date)),
                        })}
                    </p>
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setPending(null)}
                            className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
                        >
                            {t('common.paymentDate.back')}
                        </button>
                        <button
                            type="button"
                            data-modal-confirm
                            onClick={confirm}
                            autoFocus
                            className="px-6 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                            {t('common.paymentDate.confirm')}
                        </button>
                    </div>
                </div>
            )}
        </Modal>
    )

    return [guard, modal]
}
