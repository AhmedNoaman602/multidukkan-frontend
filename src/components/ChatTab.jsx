import { Sparkles } from 'lucide-react'
import { useChat } from '../hooks/useChat'
import { useTranslation } from '../i18n/useTranslation'

// Opens the chat on large screens; small ones have the icon in the top bar.
// w-6 is the page's side margin, so the tab covers nothing.
export default function ChatTab() {
    const { t } = useTranslation()
    const { open, openChat } = useChat()

    if (open) return null

    return (
        <button
            type="button"
            onClick={() => openChat()}
            title={t('chat.open')}
            aria-label={t('chat.open')}
            aria-expanded={false}
            className="group hidden lg:flex fixed end-0 bottom-20 z-30 w-6 h-28 flex-col items-center justify-center gap-1.5 bg-purple-600 bg-gradient-to-b from-purple-600 to-indigo-600 ring-1 ring-inset ring-white/15 hover:brightness-110 text-white text-[13px] leading-none font-semibold rounded-s-lg transition"
        >
            <Sparkles size={15} strokeWidth={1.75} className="transition-transform group-hover:rotate-12 group-hover:scale-110" />
            <span className="[writing-mode:vertical-rl]">{t('chat.title')}</span>
        </button>
    )
}
