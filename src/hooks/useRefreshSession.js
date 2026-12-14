import { useQueryClient } from '@tanstack/react-query'
import { useActiveSession } from '@/hooks/useActiveSession'

export function useRefreshSession() {
  const queryClient = useQueryClient()
  const { activeSessionId } = useActiveSession()

  return ({ withCounts = false } = {}) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['bundle', activeSessionId] }),
      withCounts && queryClient.invalidateQueries({ queryKey: ['sessions'] }),
    ])
}
