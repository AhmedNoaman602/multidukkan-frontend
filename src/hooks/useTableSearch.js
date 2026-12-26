import { useState } from 'react'
import { searchPage } from '../lib/tableSearch'

// The search text and open page of one table whose full list is already loaded.
export function useTableSearch(list, amountOf) {
    const [text, setText] = useState('')
    const [page, setPage] = useState(1)

    const search = text => {
        setText(text)
        setPage(1)
    }

    return { ...searchPage(list, { text, page, amountOf }), text, search, setPage }
}
