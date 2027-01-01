import { MessageCircle } from 'lucide-react'
import { useChat } from '../hooks/useChat'
import { useTranslation } from '../i18n/useTranslation'

export default function ChatButton({ from, className = '' }) {
    const { t } = useTranslation()
    const { open, openChat, closeChat } = useChat()
    const label = open ? t('chat.close') : t('chat.open')

    return (
        <button
            type="button"
            onClick={() => open ? closeChat() : openChat(from)}
            title={label}
            aria-label={label}
            aria-expanded={open}
            className={`h-9 px-2.5 flex items-center justify-center gap-1.5 bg-purple-600 hover:bg-purple-500 text-white text-[13px] font-semibold rounded-lg transition-colors shrink-0 ${className}`}
        >
            <MessageCircle size={18} strokeWidth={1.75} />
            {t('chat.ask')}
        </button>
    )
}
