import { useState } from 'react'

export const PAGE_SIZES = [10, 20, 50]

export function usePagination(items, { onChange } = {}) {
  const [requestedPage, setRequestedPage] = useState(1)
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0])

  const total = items.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(requestedPage, pageCount)
  const start = (page - 1) * pageSize

  function goTo(nextPage) {
    setRequestedPage(nextPage)
    onChange?.()
  }

  function changePageSize(size) {
    setPageSize(size)
    goTo(1)
  }

  return {
    page,
    pageSize,
    pageCount,
    total,
    start,
    pageItems: items.slice(start, start + pageSize),
    goTo,
    changePageSize,
    reset: () => goTo(1),
  }
}
