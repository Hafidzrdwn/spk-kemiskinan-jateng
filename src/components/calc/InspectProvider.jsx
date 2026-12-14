import { createContext, useContext, useMemo, useState } from 'react'
import { InspectDialog } from '@/components/calc/InspectDialog'
import { buildInspection } from '@/lib/inspectors'

const InspectContext = createContext(null)

export function InspectProvider({ results, children }) {
  const [open, setOpen] = useState(false)
  const [target, setTarget] = useState(null)
  const value = useMemo(
    () => ({
      results,
      inspect: (kind, params) => {
        setTarget({ kind, params })
        setOpen(true)
      },
    }),
    [results],
  )
  // Rincian terakhir tetap dirender selama animasi tutup dialog.
  const inspection = target ? buildInspection(target.kind, target.params, results) : null

  return (
    <InspectContext value={value}>
      {children}
      <InspectDialog open={open} onOpenChange={setOpen} inspection={inspection} />
    </InspectContext>
  )
}

export function useInspect() {
  return useContext(InspectContext)
}
