import { useTranslation } from '../i18n/useTranslation'
import { useTheme } from '../hooks/useTheme'
import { THEMES } from '../lib/theme'

const swatches = { dark: 'bg-[#111827]', grey: 'bg-[#565d6a]', light: 'bg-[#f3f1ec]' }

export default function ThemeSwitcher({ className = '' }) {
    const { t } = useTranslation()
    const { theme, setTheme } = useTheme()

    return (
        <div className={`flex gap-1 p-0.5 bg-gray-800 rounded-md ${className}`}>
            {THEMES.map(name => (
                <button
                    key={name}
                    type="button"
                    onClick={() => setTheme(name)}
                    aria-pressed={theme === name}
                    className={`flex-1 flex items-center justify-center gap-2 px-3 py-1.5 text-sm font-medium rounded transition-colors ${
                        theme === name
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-400 hover:text-white hover:bg-gray-700'
                    }`}
                >
                    <span className={`w-3.5 h-3.5 rounded-full border border-white/40 ${swatches[name]}`} aria-hidden="true" />
                    {t(`settings.appearance.themes.${name}`)}
                </button>
            ))}
        </div>
    )
}
