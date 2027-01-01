import { useState, useRef, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { useOutsideClose } from '../hooks/useOutsideClose'
import { useTranslation } from '../i18n/useTranslation'
import { formatCode, formatNumber } from '../lib/format'
import { keepInView } from '../lib/keepInView'
import { keepEnterFromSaving } from '../lib/modalKeys'
import { PRICE_FORMAT, roundPrice } from '../lib/money'
import { matchesSearch, sortBySearchMatch } from '../lib/search'

// `onCreateNew(typedText)`, when given, adds "+ New" and a "+ Add X" line for a search with no
// match; the page opens the product modal, since it knows the context (e.g. the supplier).
export default function ProductSearchInput({ products, onSelect, showCostPrice = false, placeholder, inputRef: externalRef, disabled = false, onCreateNew }) {
    const { t } = useTranslation()
    const effectivePlaceholder = placeholder ?? t('search.product.placeholder')
    const [query, setQuery] = useState('')
    const [open, setOpen] = useState(false)
    const [highlighted, setHighlighted] = useState(0)
    const [browseOpen, setBrowseOpen] = useState(false)
    const [browseQuery, setBrowseQuery] = useState('')
    const ref = useRef(null)
    const internalInputRef = useRef(null)
    const inputRefToUse = externalRef || internalInputRef

    const filtered = query.length > 0
        ? sortBySearchMatch(products.filter(p => matchesSearch(p.name, query) || matchesSearch(p.sku, query)), query).slice(0, 8)
        : []

    const browseFiltered = browseQuery.length > 0
        ? sortBySearchMatch(products.filter(p => matchesSearch(p.name, browseQuery) || matchesSearch(p.sku, browseQuery)), browseQuery)
        : products

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false)
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    useEffect(() => {
        if (browseOpen) document.body.style.overflow = 'hidden'
        else document.body.style.overflow = ''
        return () => { document.body.style.overflow = '' }
    }, [browseOpen])

    const handleSelect = (product) => {
        onSelect(product)
        setQuery('')
        setOpen(false)
        setHighlighted(0)
    }

    const handleBrowseSelect = (product) => {
        onSelect(product)
        setBrowseOpen(false)
        setBrowseQuery('')
    }

    const browseBackground = useOutsideClose(() => { setBrowseOpen(false); setBrowseQuery('') })

    const canOfferCreate = !!onCreateNew && query.trim().length > 0 && filtered.length === 0

    const startCreate = () => {
        setOpen(false)
        onCreateNew(query)
        setQuery('')
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && canOfferCreate) {
            e.preventDefault()
            startCreate()
            return
        }
        if (e.key === 'ArrowDown') {
            e.preventDefault()
            setOpen(true)
            setHighlighted(h => Math.min(h + 1, filtered.length - 1))
        } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setHighlighted(h => Math.max(h - 1, 0))
        } else if (e.key === 'Enter' && open && filtered.length > 0) {
            e.preventDefault()
            handleSelect(filtered[highlighted])
        } else if (e.key === 'Escape') {
            setOpen(false)
        } else {
            keepEnterFromSaving(e)
        }
    }

    // Expose focus method

    return (
        <>
            <div className="flex gap-2">
                <div ref={ref} className="relative flex-1">
                    <input
                        ref={inputRefToUse}
                        type="text"
                        value={query}
                        onChange={e => { setQuery(e.target.value); setOpen(true); setHighlighted(0) }}
                        onKeyDown={handleKeyDown}
                        onFocus={() => query && setOpen(true)}
                        placeholder={effectivePlaceholder}
                        autoComplete="off"
                        disabled={disabled}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    />

                    {open && filtered.length > 0 && (
                        <div className="absolute z-50 w-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl max-h-52 overflow-y-auto">
                            {filtered.map((product, i) => (
                                <div
                                    key={product.id}
                                    ref={i === highlighted ? keepInView : null}
                                    onMouseDown={() => handleSelect(product)}
                                    className={`px-3 py-2.5 cursor-pointer text-sm transition-colors ${
                                        i === highlighted ? 'bg-blue-600 text-white' : 'text-white hover:bg-gray-700'
                                    }`}
                                >
                                    <div className="flex justify-between items-center">
                                        <span className="font-medium">{product.name}</span>
                                        <span className={`text-xs ${i === highlighted ? 'text-blue-200' : 'text-gray-400'}`}>
                                            {showCostPrice && (product.cost_price ?? '') === '' ? '—' : `${formatNumber(roundPrice(showCostPrice ? product.cost_price : product.price), PRICE_FORMAT)} ${t('common.currency')}`}
                                        </span>
                                    </div>
                                    {product.sku && (
                                        <div className={`text-xs mt-0.5 ${i === highlighted ? 'text-blue-200' : 'text-gray-500'}`}>
                                            {t('search.product.skuLabel', { sku: formatCode(product.sku) })}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {open && query.length > 0 && filtered.length === 0 && (
                        <div className="absolute z-50 w-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl overflow-hidden text-sm">
                            <div className="px-3 py-3 text-gray-400">{t('search.product.noResults', { query })}</div>
                            {canOfferCreate && (
                                <button
                                    type="button"
                                    onMouseDown={(e) => { e.preventDefault(); startCreate() }}
                                    className="w-full text-start px-3 py-2.5 border-t border-gray-700 text-blue-400 hover:bg-gray-700 transition-colors"
                                >
                                    {t('search.product.addNamed', { name: query.trim() })}
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {onCreateNew && (
                    <button
                        type="button"
                        onClick={() => onCreateNew(query)}
                        disabled={disabled}
                        title={t('search.addNew')}
                        aria-label={t('search.addNew')}
                        className="w-10 shrink-0 flex items-center justify-center bg-gray-700 hover:bg-gray-600 border border-gray-600 text-gray-300 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-700"
                    >
                        <Plus size={18} />
                    </button>
                )}

                <button
                    type="button"
                    onClick={() => setBrowseOpen(true)}
                    disabled={disabled}
                    className="px-3 py-2 bg-gray-700 hover:bg-gray-600 border border-gray-600 text-gray-300 text-sm rounded-lg transition-colors whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-700"
                >
                    {t('search.browse')}
                </button>
            </div>

            {/* Browse All Modal */}
            {browseOpen && (
                <div
                    data-browse-list
                    className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
                    {...browseBackground}
                >
                    <div
                        className="bg-gray-900 border border-gray-800 rounded-xl w-full max-w-lg flex flex-col max-h-[80vh]"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between p-4 border-b border-gray-800">
                            <h3 className="text-white font-semibold">{t('search.product.browseTitle')}</h3>
                            <button
                                type="button"
                                onClick={() => { setBrowseOpen(false); setBrowseQuery('') }}
                                className="text-gray-400 hover:text-white transition-colors text-lg leading-none"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="p-4 border-b border-gray-800">
                            <input
                                type="text"
                                value={browseQuery}
                                onChange={e => setBrowseQuery(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && e.preventDefault()}
                                placeholder={t('search.product.placeholder')}
                                autoFocus
                                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                            />
                            <p className="text-gray-500 text-xs mt-2">
                                {t('search.product.countLabel', { count: browseFiltered.length })}
                            </p>
                        </div>

                        <div className="overflow-y-auto flex-1">
                            {browseFiltered.map(product => (
                                <div
                                    key={product.id}
                                    onClick={() => handleBrowseSelect(product)}
                                    className="flex items-center justify-between px-4 py-3 hover:bg-gray-800 cursor-pointer transition-colors border-b border-gray-800/50"
                                >
                                    <div>
                                        <p className="text-white text-sm font-medium">{product.name}</p>
                                        {product.sku && (
                                            <p className="text-gray-500 text-xs mt-0.5">{t('search.product.skuLabel', { sku: formatCode(product.sku) })}</p>
                                        )}
                                    </div>
                                    <div className="text-end">
<p className="text-white text-sm font-medium">
    {showCostPrice && (product.cost_price ?? '') === '' ? '—' : `${formatNumber(roundPrice(showCostPrice ? product.cost_price : product.price), PRICE_FORMAT)} ${t('common.currency')}`}
</p>                                        <p className="text-gray-500 text-xs">{product.unit}</p>
                                    </div>
                                </div>
                            ))}
                            {browseFiltered.length === 0 && (
                                <div className="text-center py-12 text-gray-500 text-sm">{t('search.product.noResultsBrowse')}</div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}