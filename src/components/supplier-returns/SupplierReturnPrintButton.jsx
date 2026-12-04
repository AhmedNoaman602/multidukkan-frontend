import { useTranslation } from '../../i18n/useTranslation'

export default function SupplierReturnPrintButton({ ret }) {
    const { t } = useTranslation()

    return (
        <button
            type="button"
            onClick={e => { e.stopPropagation(); window.open(`/supplier-returns/${ret.id}/slip`, '_blank') }}
            className="px-3 py-1 bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-medium rounded-lg hover:bg-green-500/20 transition-colors whitespace-nowrap"
        >
            {t('supplierReturns.slip.button')}
        </button>
    )
}
