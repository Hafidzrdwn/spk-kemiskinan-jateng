import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router'
import { ActiveSessionProvider } from '@/hooks/useActiveSession'
import { Toaster } from '@/components/ui/sonner'
import App from '@/App'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ActiveSessionProvider>
          <App />
          <Toaster />
        </ActiveSessionProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
