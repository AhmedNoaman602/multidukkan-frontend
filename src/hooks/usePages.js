import { useState } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import api from '../api/axios'

// One page at a time of a list the server sends with { meta: { last_page } }.
export function usePages(queryKey, url, search = '') {
    // A page number belongs to the search it was opened in, so a new search starts at page 1.
    const [opened, setOpened] = useState({ search, page: 1 })
    const page = opened.search === search ? opened.page : 1
    const setPage = page => setOpened({ search, page })

    const { data, isLoading, isError, isPlaceholderData } = useQuery({
        queryKey: [...queryKey, page, search],
        queryFn: () => api.get(url, { params: { page, search: search || undefined } }).then(res => res.data),
        placeholderData: keepPreviousData,
    })

    const lastPage = data?.meta?.last_page ?? 1

    // The open page can disappear when the list gets shorter.
    if (data && !isPlaceholderData && page > lastPage) setPage(lastPage)

    return { data, isLoading, isError, isPlaceholderData, page, lastPage, setPage }
}
