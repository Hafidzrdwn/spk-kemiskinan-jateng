import { useState } from 'react'

export function useRowSelection(visibleIds) {
  const [picked, setPicked] = useState(() => new Set())

  const selectedIds = visibleIds.filter((id) => picked.has(id))
  const allSelected = visibleIds.length > 0 && selectedIds.length === visibleIds.length

  function toggle(id) {
    setPicked((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleAll() {
    setPicked((current) => {
      const next = new Set(current)
      visibleIds.forEach((id) => (allSelected ? next.delete(id) : next.add(id)))
      return next
    })
  }

  return {
    selectedIds,
    allSelected,
    someSelected: selectedIds.length > 0 && !allSelected,
    isSelected: (id) => picked.has(id),
    toggle,
    toggleAll,
    clear: () => setPicked(new Set()),
  }
}
