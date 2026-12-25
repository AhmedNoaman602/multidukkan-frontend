import { useState } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import api from '../api/axios'

// One page at a time of a list the server sends with { meta: { last_page } }.
export function usePages(queryKey, url) {
    const [page, setPage] = useState(1)

    const { data, isLoading, isError, isPlaceholderData } = useQuery({
        queryKey: [...queryKey, page],
        queryFn: () => api.get(url, { params: { page } }).then(res => res.data),
        placeholderData: keepPreviousData,
    })

    const lastPage = data?.meta?.last_page ?? 1

    // The open page can disappear when the list gets shorter.
    if (data && !isPlaceholderData && page > lastPage) setPage(lastPage)

    return { data, isLoading, isError, page, lastPage, setPage }
}
