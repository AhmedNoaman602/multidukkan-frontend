import { useState } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import BackButton from '../components/BackButton'
import StatementSheet from '../components/statement/StatementSheet'
import { useTranslation } from '../i18n/useTranslation'
import { periodRange, statementError } from '../lib/statement'

const PERIODS = ['month', 'lastMonth', 'year']

export default function StatementPage({ party }) {
    const { id } = useParams()
    const { t } = useTranslation()
    const [range, setRange] = useState(null)
    const today = new Date().toLocaleDateString('en-CA')

    const { data, isLoading, isError, error } = useQuery({
        queryKey: [party.ns, id, 'statement', range?.from, range?.to],
        queryFn: () => api.get(`/${party.ns}/${id}/statement`, { params: range ?? undefined }).then(res => res.data.data),
        placeholderData: keepPreviousData,
        retry: false,
    })

    if (isLoading) return <LoadingSpinner />

    const shown = range ?? { from: data?.from ?? '', to: data?.to ?? '' }
    const activePeriod = PERIODS.find(p => {
        const r = periodRange(p, today)
        return r.from === shown.from && r.to === shown.to
    })
    const fieldClass = 'px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg text-sm focus:outline-none focus:border-blue-500'
    const canPrint = data && !isError && shown.from && shown.to

    return (
        <div className="max-w-6xl">
            <div className="flex justify-between items-center gap-3 mb-6">
                <BackButton label={t(`${party.ns}.statement.back`)} to={`/${party.ns}/${id}/balance`} />
                <div className="text-end">
                    <h2 className="text-2xl font-bold text-white">{t(`${party.ns}.statement.title`)}</h2>
                    {data && <p className="text-gray-400 text-sm">{data[party.name].name}</p>}
                </div>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-4 flex flex-wrap items-center gap-3">
                <div className="flex flex-wrap gap-2">
                    {PERIODS.map(period => (
                        <button
                            key={period}
                            type="button"
                            onClick={() => setRange(periodRange(period, today))}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                                activePeriod === period
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-800 text-gray-400 hover:text-white border border-gray-700'
                            }`}
                        >
                            {t(`${party.ns}.statement.periods.${period}`)}
                        </button>
                    ))}
                </div>
                <label className="flex items-center gap-2">
                    <span className="text-gray-500 text-sm">{t('common.from')}</span>
                    <input type="date" value={shown.from} max={shown.to || today}
                        onChange={e => e.target.value && setRange({ ...shown, from: e.target.value })} className={fieldClass} />
                </label>
                <label className="flex items-center gap-2">
                    <span className="text-gray-500 text-sm">{t('common.to')}</span>
                    <input type="date" value={shown.to} min={shown.from} max={today}
                        onChange={e => e.target.value && setRange({ ...shown, to: e.target.value })} className={fieldClass} />
                </label>
                <button
                    type="button"
                    onClick={() => window.open(`/${party.ns}/${id}/statement/print?from=${shown.from}&to=${shown.to}`, '_blank')}
                    disabled={!canPrint}
                    className="ms-auto px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed border border-gray-700 text-gray-200 text-sm font-medium rounded-lg transition-colors"
                >
                    {t(`${party.ns}.statement.print`)}
                </button>
            </div>

            {isError || !data ? (
                <div className="bg-gray-900 border border-gray-800 rounded-xl text-center py-16 text-gray-400">
                    {statementError(error, t, party)}
                </div>
            ) : (
                <div className="bg-white text-gray-900 rounded-lg p-6">
                    <StatementSheet party={party} data={data} />
                </div>
            )}
        </div>
    )
}
