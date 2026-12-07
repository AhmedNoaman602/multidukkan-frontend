import { useTranslation } from '../../i18n/useTranslation'
import { formatCode, formatDate, formatIdentifier, formatNumber } from '../../lib/format'
import { TOTAL_FORMAT, roundTotal } from '../../lib/money'
import { balanceSide } from '../../lib/statement'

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

export default function StatementSheet({ data, print = false, businessName, printedOn }) {
    const { t, lang } = useTranslation()
    const money = useMoney()
    const cell = 'px-2 py-2 text-start'
    const num = 'px-2 py-2 text-end tabular-nums'
    const due = balanceSide(data.closing)
    const { customer } = data

    const table = (
        <table className={`statement-table w-full ${print ? 'text-xs' : 'min-w-[760px] text-sm'}`}>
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
                    <td className={`${cell} whitespace-nowrap`}>{formatDate(data.from, lang)}</td>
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
    )

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap justify-between items-start gap-3 border-b-2 border-gray-900 pb-3">
                <div>
                    {businessName && <p className="text-lg font-bold">{businessName}</p>}
                    <p className="text-xl font-bold">{t('customers.statement.title')}</p>
                    <p className="text-sm">
                        {t('common.customer')}: {customer.code && <span className="font-mono">{formatCode(customer.code)} — </span>}{customer.name}
                    </p>
                    {customer.phone && <p className="text-sm">{t('common.phone')}: {formatCode(customer.phone)}</p>}
                </div>
                <div className="text-sm">
                    <p>{t('common.from')}: {formatDate(data.from, lang)}</p>
                    <p>{t('common.to')}: {formatDate(data.to, lang)}</p>
                    {printedOn && <p className="text-gray-500">{t('customers.statement.printedOn')}: {formatDate(printedOn, lang)}</p>}
                </div>
            </div>

            {print ? table : <div className="overflow-x-auto">{table}</div>}

            <div className="statement-end space-y-4">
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
        </div>
    )
}
