import { useTranslation } from '../../i18n/useTranslation'
import { FILTER_MODES, emptyFilter, isFiltered } from '../../lib/cashSheetFilters'
import { todayDate } from '../../lib/paymentDate'

const INPUT = 'px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg text-sm focus:outline-none focus:border-blue-500'

// The date filter of the saved sheets list, in the style of the orders list.
export default function CashSheetFilterBar({ filter, onChange }) {
    const { t } = useTranslation()
    const today = todayDate()
    const set = (fields) => onChange({ ...filter, ...fields })

    return (
        <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
                <span className="text-gray-500 text-xs">{t('cashSheet.previous.filterLabel')}</span>
                {FILTER_MODES.map(mode => (
                    <button
                        key={mode}
                        type="button"
                        onClick={() => onChange({ ...emptyFilter(), mode })}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                            filter.mode === mode
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-800 text-gray-400 hover:text-white border border-gray-700'
                        }`}
                    >
                        {t(`cashSheet.previous.modes.${mode}`)}
                    </button>
                ))}
            </div>

            {filter.mode === 'exact' && (
                <input type="date" value={filter.date} max={today} onChange={e => set({ date: e.target.value })} className={INPUT} />
            )}

            {filter.mode === 'range' && (
                <div className="flex items-center gap-2">
                    <span className="text-gray-500 text-sm">{t('common.from')}</span>
                    <input type="date" value={filter.from} max={filter.to || today} onChange={e => set({ from: e.target.value })} className={INPUT} />
                    <span className="text-gray-500 text-sm">{t('common.to')}</span>
                    <input type="date" value={filter.to} min={filter.from} max={today} onChange={e => set({ to: e.target.value })} className={INPUT} />
                </div>
            )}

            {filter.mode === 'month' && (
                <input type="month" value={filter.month} max={today.slice(0, 7)} onChange={e => set({ month: e.target.value })} className={INPUT} />
            )}

            {isFiltered(filter) && (
                <button
                    type="button"
                    onClick={() => onChange(emptyFilter())}
                    className="px-3 py-1.5 bg-red-500/10 border border-red-500/20 text-red-400 hover:text-red-300 rounded-lg text-xs transition-colors"
                >
                    {t('common.clearFilters')}
                </button>
            )}
        </div>
    )
}
