import { useEffect, useRef } from 'react'

// Esc closes only the modal on top, so a modal opened from inside another keeps the one below.
export default function Modal({ open, onClose, title, children, error, success, maxWidth = 'max-w-md' }) {
    const overlayRef = useRef(null)

    useEffect(() => {
        if (!open) return
        const handleEsc = (e) => {
            if (e.key !== 'Escape') return
            const overlays = document.querySelectorAll('[data-modal-overlay]')
            if (overlays[overlays.length - 1] === overlayRef.current) onClose()
        }
        window.addEventListener('keydown', handleEsc)
        return () => window.removeEventListener('keydown', handleEsc)
    }, [open, onClose])

    if (!open) return null
    return (

    <div ref={overlayRef} data-modal-overlay className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className={`bg-gray-900 border border-gray-800 rounded-xl p-6 w-full ${maxWidth} mx-4 max-h-[90vh] overflow-y-auto`} onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">✕</button>
        </div>
        {children}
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