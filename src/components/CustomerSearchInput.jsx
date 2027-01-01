import { useState, useRef, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { useTranslation } from '../i18n/useTranslation'
import { formatCode } from '../lib/format'
import { keepInView } from '../lib/keepInView'
import { keepEnterFromSaving } from '../lib/modalKeys'
import { useLookupPages, useLookupSearch } from '../hooks/useLookup'
import { useOutsideClose } from '../hooks/useOutsideClose'
import NewCustomerModal from './NewCustomerModal'

// Searches /customers/lookup on the server (MUL2-53). `selected` is the chosen customer object;
// onSelect receives a customer, or null when the choice is cleared. `allowCreate` adds "+ New",
// which saves a customer in a modal and selects it (every role may create customers).
export default function CustomerSearchInput({ selected, onSelect, placeholder, autoFocus = false, allowCreate = false }) {
    const { t } = useTranslation()
    const effectivePlaceholder = placeholder ?? t('search.customer.placeholder')
    const [query, setQuery] = useState('')
    const [open, setOpen] = useState(false)
    const [highlighted, setHighlighted] = useState(0)
    const [browseOpen, setBrowseOpen] = useState(false)
    const [browseQuery, setBrowseQuery] = useState('')
    const [creating, setCreating] = useState(null)
    const ref = useRef(null)

    const search = useLookupSearch('/customers/lookup', query)
    const filtered = search.results.slice(0, 8)
    const browse = useLookupPages('/customers/lookup', browseQuery, browseOpen)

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

    const handleSelect = (customer) => {
        onSelect(customer)
        setQuery('')
        setOpen(false)
        setHighlighted(0)
    }

    const handleBrowseSelect = (customer) => {
        onSelect(customer)
        setBrowseOpen(false)
        setBrowseQuery('')
    }

    const browseBackground = useOutsideClose(() => { setBrowseOpen(false); setBrowseQuery('') })

    const handleClear = () => {
        onSelect(null)
        setQuery('')
    }

    const startCreate = (name = '') => {
        setOpen(false)
        setCreating(name)
    }

    const handleCreated = (customer) => {
        setCreating(null)
        handleSelect(customer)
    }

    const canOfferCreate = allowCreate && !search.searching && !search.failed && query.trim().length > 0 && filtered.length === 0

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && canOfferCreate) {
            e.preventDefault()
            startCreate(query)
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
            handleSelect(filtered[Math.min(highlighted, filtered.length - 1)])
        } else if (e.key === 'Escape') {
            setOpen(false)
        } else {
            keepEnterFromSaving(e)
        }
    }

    if (selected) {
        return (
            <div className="flex items-center justify-between px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center shrink-0">
                        <span className="text-blue-400 text-xs font-bold">{selected.name.charAt(0)}</span>
                    </div>
                    <div className="min-w-0">
                        <span className="text-white text-sm font-medium">{selected.name}</span>
                        <span className="text-gray-400 text-sm ms-2">{formatCode(selected.phone)}</span>
                        {selected.code && (
                            <span className="text-gray-500 text-xs ms-2">{formatCode(selected.code)}</span>
                        )}
                    </div>
                </div>
                <button
                    type="button"
                    onClick={handleClear}
                    className="text-gray-500 hover:text-red-400 transition-colors text-sm ms-3 shrink-0"
                >
                    ✕
                </button>
            </div>
        )
    }

    const dropdownMessage = search.failed
        ? t('search.failed')
        : search.searching
            ? t('search.searching')
            : query.trim().length > 0 && filtered.length === 0
                ? t('search.customer.noResults', { query })
                : null

    return (
        <>
            <div className="flex gap-2">
                <div ref={ref} className="relative flex-1">
                    <input
                        type="text"
                        value={query}
                        onChange={e => { setQuery(e.target.value); setOpen(true); setHighlighted(0) }}
                        onKeyDown={handleKeyDown}
                        onFocus={() => query && setOpen(true)}
                        placeholder={effectivePlaceholder}
                        autoComplete="off"
                        autoFocus={autoFocus}
                        className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                    />

                    {open && filtered.length > 0 && (
                        <div className="absolute z-50 w-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl max-h-52 overflow-y-auto">
                            {filtered.map((customer, i) => (
                                <div
                                    key={customer.id}
                                    ref={i === highlighted ? keepInView : null}
                                    onMouseDown={() => handleSelect(customer)}
                                    className={`px-3 py-2.5 cursor-pointer text-sm transition-colors ${
                                        i === highlighted ? 'bg-blue-600 text-white' : 'text-white hover:bg-gray-700'
                                    }`}
                                >
                                    <div className="flex justify-between items-center">
                                        <span className="font-medium">{customer.name}</span>
                                        <span className={`text-xs ${i === highlighted ? 'text-blue-200' : 'text-gray-400'}`}>{formatCode(customer.phone)}</span>
                                    </div>
                                    {(customer.code || customer.area) && (
                                        <div className={`text-xs mt-0.5 ${i === highlighted ? 'text-blue-200' : 'text-gray-500'}`}>
                                            {[formatCode(customer.code), customer.area].filter(Boolean).join(' · ')}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {open && filtered.length === 0 && dropdownMessage && (
                        <div className="absolute z-50 w-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl overflow-hidden text-sm">
                            <div className="px-3 py-3 text-gray-400">{dropdownMessage}</div>
                            {canOfferCreate && (
                                <button
                                    type="button"
                                    onMouseDown={(e) => { e.preventDefault(); startCreate(query) }}
                                    className="w-full text-start px-3 py-2.5 border-t border-gray-700 text-blue-400 hover:bg-gray-700 transition-colors"
                                >
                                    {t('search.customer.addNamed', { name: query.trim() })}
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {allowCreate && (
                    <button
                        type="button"
                        onClick={() => startCreate(query)}
                        title={t('search.addNew')}
                        aria-label={t('search.addNew')}
                        className="w-10 shrink-0 flex items-center justify-center bg-gray-700 hover:bg-gray-600 border border-gray-600 text-gray-300 rounded-lg transition-colors"
                    >
                        <Plus size={18} />
                    </button>
                )}

                <button
                    type="button"
                    onClick={() => setBrowseOpen(true)}
                    className="px-3 py-2 bg-gray-700 hover:bg-gray-600 border border-gray-600 text-gray-300 text-sm rounded-lg transition-colors whitespace-nowrap"
                >
                    {t('search.browse')}
                </button>
            </div>

            {/* Browse customers modal */}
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
                            <h3 className="text-white font-semibold">{t('search.customer.browseTitle')}</h3>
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
                                placeholder={t('search.customer.placeholder')}
                                autoFocus
                                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                            />
                            <p className="text-gray-500 text-xs mt-2">
                                {browse.total !== undefined ? t('search.customer.countLabel', { count: browse.total }) : t('search.searching')}
                            </p>
                        </div>

                        <div className="overflow-y-auto flex-1">
                            {browse.items.map(customer => (
                                <div
                                    key={customer.id}
                                    onClick={() => handleBrowseSelect(customer)}
                                    className="flex items-center justify-between px-4 py-3 hover:bg-gray-800 cursor-pointer transition-colors border-b border-gray-800/50"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center shrink-0">
                                            <span className="text-blue-400 text-xs font-bold">{customer.name.charAt(0)}</span>
                                        </div>
                                        <div>
                                            <p className="text-white text-sm font-medium">{customer.name}</p>
                                            {(customer.code || customer.area) && (
                                                <p className="text-gray-500 text-xs mt-0.5">{[formatCode(customer.code), customer.area].filter(Boolean).join(' · ')}</p>
                                            )}
                                        </div>
                                    </div>
                                    <p className="text-gray-400 text-sm">{formatCode(customer.phone)}</p>
                                </div>
                            ))}
                            {browse.hasMore && (
                                <button
                                    type="button"
                                    onClick={() => browse.loadMore()}
                                    disabled={browse.loadingMore}
                                    className="w-full py-3 text-sm text-blue-400 hover:bg-gray-800 transition-colors disabled:text-gray-500"
                                >
                                    {browse.loadingMore ? t('search.searching') : t('search.showMore')}
                                </button>
                            )}
                            {browse.failed && (
                                <div className="text-center py-12 text-gray-500 text-sm">{t('search.failed')}</div>
                            )}
                            {!browse.failed && !browse.searching && browse.items.length === 0 && (
                                <div className="text-center py-12 text-gray-500 text-sm">{t('search.customer.noResultsBrowse')}</div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {creating !== null && (
                <NewCustomerModal
                    initialName={creating}
                    onClose={() => setCreating(null)}
                    onCreated={handleCreated}
                />
            )}
        </>
    )
}
