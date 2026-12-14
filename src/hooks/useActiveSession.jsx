import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useSessions } from '@/hooks/useSessions'

const STORAGE_KEY = 'timbang.activeSessionId'
const ActiveSessionContext = createContext(null)

function readStoredId() {
  const stored = Number(localStorage.getItem(STORAGE_KEY))
  return Number.isInteger(stored) && stored > 0 ? stored : null
}

export function ActiveSessionProvider({ children }) {
  const [storedId, setStoredId] = useState(readStoredId)
  const { data: sessions } = useSessions()

  const isMissing =
    Boolean(sessions) && storedId !== null && !sessions.some((session) => session.id === storedId)
  const activeSessionId = isMissing ? null : storedId

  useEffect(() => {
    if (isMissing) localStorage.removeItem(STORAGE_KEY)
  }, [isMissing])

  const setActiveSessionId = useCallback((id) => {
    localStorage.setItem(STORAGE_KEY, String(id))
    setStoredId(id)
  }, [])

  const clearActiveSession = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setStoredId(null)
  }, [])

  const value = useMemo(
    () => ({ activeSessionId, setActiveSessionId, clearActiveSession }),
    [activeSessionId, setActiveSessionId, clearActiveSession],
  )

  return <ActiveSessionContext value={value}>{children}</ActiveSessionContext>
}

export function useActiveSession() {
  const context = useContext(ActiveSessionContext)
  if (!context) throw new Error('useActiveSession harus dipakai di dalam ActiveSessionProvider.')
  return context
}
