import { useTranslation } from '../i18n/useTranslation'

export default function FilterTabs({ tabs, selected, onSelect, className = '' }) {
    const { t } = useTranslation()

    return (
        <div className={`flex gap-2 overflow-x-auto ${className}`}>
            {tabs.map(tab => (
                <button
                    key={tab.key}
                    type="button"
                    onClick={() => onSelect(tab.key)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                        String(selected) === String(tab.key)
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
                    }`}
                >
                    {tab.label}
                    {tab.shelf && <span className="ms-1.5 text-xs opacity-75">({t('common.shelf')})</span>}
                </button>
            ))}
        </div>
    )
}
