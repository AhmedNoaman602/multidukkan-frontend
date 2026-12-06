import { useState } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import BackButton from '../components/BackButton'
import { useTranslation } from '../i18n/useTranslation'
import { formatDate, formatIdentifier, formatNumber } from '../lib/format'
import { TOTAL_FORMAT, roundTotal } from '../lib/money'
import { balanceSide, periodRange } from '../lib/statement'

const PERIODS = ['month', 'lastMonth', 'year']

const SIDE_TONE = {
    debit: 'text-red-700',
    credit: 'text-green-700',
}

const DUE_TONE = {
    debit: 'bg-red-50 text-red-800',
    credit: 'bg-green-50 text-green-800',
}

function useMoney() {
    const { lang } = useTranslation()
    return value => formatNumber(roundTotal(value), TOTAL_FORMAT, lang)
}

function Balance({ value, muted = false }) {
    const { t } = useTranslation()
    const money = useMoney()
    const { amount, side } = balanceSide(value)
    const tone = muted || !side ? 'text-gray-500' : SIDE_TONE[side]

    return (
        <span className={`whitespace-nowrap ${tone}`}>
            {money(amount)}{side && ` ${t(`customers.statement.side.${side}`)}`}
        </span>
    )
}

function errorText(error, t) {
    if (error?.response?.status === 403) return t('customers.statement.forbidden')
    if (error?.response?.status === 422) return error.response.data?.message || t('customers.statement.loadFailed')
    return t('customers.statement.loadFailed')
}

export default function CustomerStatement() {
    const { id } = useParams()
    const { t, lang } = useTranslation()
    const money = useMoney()
    const [range, setRange] = useState(null)
    const today = new Date().toLocaleDateString('en-CA')

    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['customers', id, 'statement', range?.from, range?.to],
        queryFn: () => api.get(`/customers/${id}/statement`, { params: range ?? undefined }).then(res => res.data.data),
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
    const cell = 'px-2 py-2 text-start'
    const num = 'px-2 py-2 text-end tabular-nums'
    const due = data ? balanceSide(data.closing) : null

    return (
        <div className="max-w-6xl">
            <div className="flex justify-between items-center gap-3 mb-6">
                <BackButton label={t('customers.statement.back')} to={`/customers/${id}/balance`} />
                <div className="text-end">
                    <h2 className="text-2xl font-bold text-white">{t('customers.statement.title')}</h2>
                    {data && <p className="text-gray-400 text-sm">{data.customer.name}</p>}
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
                            {t(`customers.statement.periods.${period}`)}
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
            </div>

            {isError || !data ? (
                <div className="bg-gray-900 border border-gray-800 rounded-xl text-center py-16 text-gray-400">
                    {errorText(error, t)}
                </div>
            ) : (
                <div className="bg-white text-gray-900 rounded-lg p-6 space-y-4">
                    <div className="flex flex-wrap justify-between items-start gap-3 border-b-2 border-gray-900 pb-3">
                        <div>
                            <p className="text-xl font-bold">{t('customers.statement.title')}</p>
                            <p className="text-sm">{t('common.customer')}: {data.customer.name}</p>
                        </div>
                        <div className="text-sm">
                            <p>{t('common.from')}: {formatDate(data.from, lang)}</p>
                            <p>{t('common.to')}: {formatDate(data.to, lang)}</p>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-sm">
                            <thead className="bg-gray-200">
                                <tr>
                                    <th className={cell}>{t('common.date')}</th>
                                    <th className={cell}>{t('customers.statement.columns.description')}</th>
                                    <th className={cell}>{t('customers.statement.columns.document')}</th>
                                    <th className={num}>{t('customers.statement.columns.credit')}</th>
                                    <th className={num}>{t('customers.statement.columns.debit')}</th>
                                    <th className={num}>{t('customers.statement.columns.balance')}</th>
                                    <th className="px-2 py-2 text-center">{t('customers.statement.columns.method')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="bg-gray-100 font-bold border-b border-gray-300">
                                    <td className={cell}>{formatDate(data.from, lang)}</td>
                                    <td className={cell} colSpan={4}>{t('customers.statement.opening')}</td>
                                    <td className={num}><Balance value={data.opening} /></td>
                                    <td />
                                </tr>
                                {data.rows.length === 0 && (
                                    <tr className="border-b border-gray-200">
                                        <td colSpan={7} className="px-2 py-6 text-center text-gray-500">{t('customers.statement.noRows')}</td>
                                    </tr>
                                )}
                                {data.rows.map((row, i) => {
                                    const note = row.kind === 'paid_from_credit'
                                    return (
                                        <tr key={i} className={`border-b border-gray-200 ${note ? 'text-gray-500' : ''}`}>
                                            <td className={`${cell} whitespace-nowrap`}>{formatDate(row.date, lang)}</td>
                                            <td className={cell}>
                                                {t(`customers.statement.kinds.${row.kind}`)}
                                                {note && ` (${money(row.amount)})`}
                                            </td>
                                            <td className={`${cell} font-mono ${row.document ? 'text-blue-700' : 'text-gray-500'}`}>
                                                {row.document ? formatIdentifier(row.document) : '—'}
                                            </td>
                                            <td className={num}>{Number(row.credit) ? money(row.credit) : ''}</td>
                                            <td className={num}>{Number(row.debit) ? money(row.debit) : ''}</td>
                                            <td className={num}><Balance value={row.balance} muted={note} /></td>
                                            <td className="px-2 py-2 text-center">{row.method ? t(`enums.paymentMethod.${row.method}`) : ''}</td>
                                        </tr>
                                    )
                                })}
                                <tr className="font-bold border-t-2 border-gray-900">
                                    <td className={cell} colSpan={3}>{t('customers.statement.totals')}</td>
                                    <td className={num}>{money(data.totals.credit)}</td>
                                    <td className={num}>{money(data.totals.debit)}</td>
                                    <td className={num}><Balance value={data.closing} /></td>
                                    <td />
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-2 text-sm max-w-2xl border-t border-gray-200 pt-3">
                        <div className="flex justify-between gap-3">
                            <span className="text-gray-600">{t('customers.statement.summary.opening')}</span>
                            <Balance value={data.opening} />
                        </div>
                        {['sales', 'cancelled', 'returns', 'received', 'paid_out'].map(key => (
                            <div key={key} className="flex justify-between gap-3">
                                <span className="text-gray-600">{t(`customers.statement.summary.${key}`)}</span>
                                <span className="font-semibold tabular-nums">{money(data.summary[key])}</span>
                            </div>
                        ))}
                    </div>

                    <div className={`flex justify-between gap-3 px-4 py-3 rounded-lg font-bold text-base ${due.side ? DUE_TONE[due.side] : 'bg-gray-100 text-gray-700'}`}>
                        <span>{t('customers.statement.due')}</span>
                        <span>{money(due.amount)}{due.side && ` ${t(`customers.statement.side.${due.side}`)}`}</span>
                    </div>
                </div>
            )}
        </div>
    )
}
