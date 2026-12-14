import { useQuery } from '@tanstack/react-query'
import { listSessions } from '@/api/sessions'

export function useSessions() {
  return useQuery({ queryKey: ['sessions'], queryFn: listSessions })
}
