import { useQuery } from '@tanstack/react-query'
import { useParams, useSearchParams } from 'react-router-dom'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner'
import StatementSheet from '../components/statement/StatementSheet'
import { useTranslation } from '../i18n/useTranslation'
import { statementError } from '../lib/statement'

function readUser() {
    try {
        return JSON.parse(localStorage.getItem('user') || '{}')
    } catch {
        return {}
    }
}

export default function StatementPrintPage({ party }) {
    const { id } = useParams()
    const [searchParams] = useSearchParams()
    const { t } = useTranslation()
    const from = searchParams.get('from')
    const to = searchParams.get('to')
    const params = from && to ? { from, to } : undefined
    const user = readUser()

    const { data, isLoading, isError, error } = useQuery({
        queryKey: [party.ns, id, 'statement', from, to],
        queryFn: () => api.get(`/${party.ns}/${id}/statement`, { params }).then(res => res.data.data),
        retry: false,
    })

    if (isLoading) return (
        <div className="flex items-center justify-center min-h-screen bg-white">
            <LoadingSpinner />
        </div>
    )

    if (isError || !data) return (
        <div className="flex items-center justify-center min-h-screen bg-white">
            <p className="text-red-600">{statementError(error, t, party)}</p>
        </div>
    )

    return (
        <>
            <style>{`
    @page { size: A4 portrait; margin: 12mm; }
    @media print {
        .no-print { display: none !important; }
        body { background: white !important; }
        .statement-paper { box-shadow: none !important; max-width: none !important; margin: 0 !important; padding: 0 !important; border-radius: 0 !important; }
        .statement-paper, .statement-paper * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .statement-table thead { display: table-header-group; }
        .statement-table tr { break-inside: avoid; }
        .statement-end { break-inside: avoid; }
    }
    body {
        background: #d7dbe4ff !important;
        color: #111827 !important;
    }
`}</style>

            <div className="no-print flex justify-center pt-6 pb-2 gap-3">
                <button
                    onClick={() => window.close()}
                    className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-medium rounded-lg transition-colors"
                >
                    {t('common.closeWindow')}
                </button>
                <button
                    onClick={() => window.print()}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                    {t('common.printOrSavePdf')}
                </button>
            </div>

            <div className="statement-paper max-w-4xl mx-auto bg-white shadow-lg rounded-lg p-8 mb-10 text-gray-900">
                <StatementSheet
                    party={party}
                    data={data}
                    print
                    businessName={user.business_name}
                    printedOn={new Date().toLocaleDateString('en-CA')}
                />
            </div>
        </>
    )
}
