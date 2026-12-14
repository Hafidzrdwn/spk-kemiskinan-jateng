import { useQuery } from '@tanstack/react-query'
import { fetchBundle } from '@/api/bundle'

export function useSessionBundle(id) {
  return useQuery({
    queryKey: ['bundle', id],
    queryFn: () => fetchBundle(id),
    enabled: Boolean(id),
  })
}
