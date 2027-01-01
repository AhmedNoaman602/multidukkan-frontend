import { Sparkles } from 'lucide-react'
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
            className={`group h-9 px-2.5 flex items-center justify-center gap-1.5 bg-purple-600 bg-gradient-to-br from-purple-600 to-indigo-600 ring-1 ring-inset ring-white/15 hover:brightness-110 text-white text-[13px] font-semibold whitespace-nowrap rounded-lg transition shrink-0 ${className}`}
        >
            <Sparkles size={17} strokeWidth={1.75} className="transition-transform group-hover:rotate-12 group-hover:scale-110" />
            {t('chat.title')}
        </button>
    )
}
