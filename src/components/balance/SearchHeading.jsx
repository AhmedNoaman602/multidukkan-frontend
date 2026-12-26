import SearchInput from '../SearchInput'

// A table's title with its search box beside it, or below it on a phone.
export default function SearchHeading({ title, text, onSearch, placeholder }) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
            <h3 className="text-white font-semibold">{title}</h3>
            <SearchInput value={text} onChange={e => onSearch(e.target.value)} placeholder={placeholder} />
        </div>
    )
}
