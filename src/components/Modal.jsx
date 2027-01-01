import { useEffect, useRef, useState } from 'react'
import { useOutsideClose } from '../hooks/useOutsideClose'
import { useTranslation } from '../i18n/useTranslation'
import { enterAction } from '../lib/modalKeys'
import ChatButton from './ChatButton'

const CONFIRM_BUTTON = 'button[type="submit"], button[data-modal-confirm]'

const topLayer = (selector) => {
    const layers = document.querySelectorAll(selector)
    return layers[layers.length - 1]
}

// Enter presses the modal's submit button. With `clickOnly` (delete, cancel) it asks for a click instead.
export default function Modal({ open, ...props }) {
    return open ? <OpenModal {...props} /> : null
}

// Esc and Enter act only on the modal on top, so a modal opened from inside another keeps the one below.
function OpenModal({ onClose, title, children, error, success, maxWidth = 'max-w-md', clickOnly = false }) {
    const { t } = useTranslation()
    const overlayRef = useRef(null)
    const [buttonToClick, setButtonToClick] = useState(null)
    const background = useOutsideClose(onClose)

    useEffect(() => {
        const handleKey = (e) => {
            const overlay = overlayRef.current
            if (e.key === 'Escape') {
                if (topLayer('[data-modal-overlay]') === overlay) onClose()
                return
            }
            if (topLayer('[data-modal-overlay], [data-browse-list]') !== overlay) return

            const action = enterAction(e, { inside: overlay.contains(e.target), clickOnly })
            if (action === 'leave') return
            e.preventDefault()

            const button = overlay.querySelector(CONFIRM_BUTTON)
            if (!button || button.disabled) return
            if (action === 'save') button.click()
            if (action === 'ask') setButtonToClick(button.textContent)
        }
        window.addEventListener('keydown', handleKey)
        return () => window.removeEventListener('keydown', handleKey)
    }, [onClose, clickOnly])

    return (

    <div ref={overlayRef} data-modal-overlay className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" {...background}>
      <div className={`bg-gray-900 border border-gray-800 rounded-xl p-6 w-full ${maxWidth} mx-4 max-h-[90vh] overflow-y-auto`} onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <div className="flex items-center gap-4">
            <ChatButton from={title} />
            <button type="button" onClick={onClose} className="text-gray-400 hover:text-white">✕</button>
          </div>
        </div>
        {children}
        {buttonToClick && (
          <div role="status" className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 px-4 py-3 rounded-lg mt-6 text-sm">
            {t('common.clickToConfirm', { button: buttonToClick })}
          </div>
        )}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg mt-6 text-sm">
            {error}
          </div>
        )}
        {success && (
                <div className="bg-green-500/10 border border-green-500/20 text-green-400 px-4 py-3 rounded-lg mt-6 text-sm">
                    {success}
                </div>
            )}
      </div>
    </div>
  );
}
