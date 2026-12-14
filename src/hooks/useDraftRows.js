import { useRef, useState } from 'react'

export function useDraftRows(createBlank) {
  const [rows, setRows] = useState([])
  const nextKey = useRef(1)

  function add(afterKey) {
    const key = nextKey.current++
    setRows((current) => {
      const row = { key, values: createBlank(current) }
      const index = current.findIndex((item) => item.key === afterKey)
      if (index === -1) return [...current, row]
      return [...current.slice(0, index + 1), row, ...current.slice(index + 1)]
    })
  }

  function remove(key) {
    setRows((current) => current.filter((row) => row.key !== key))
  }

  function update(key, field, value) {
    setRows((current) =>
      current.map((row) =>
        row.key === key ? { ...row, values: { ...row.values, [field]: value } } : row,
      ),
    )
  }

  return { rows, add, remove, update, clear: () => setRows([]) }
}
