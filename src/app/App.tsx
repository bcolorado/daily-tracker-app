import { RouterProvider } from 'react-router'
import { AppProviders } from './AppProviders'
import { OfflineBanner } from './OfflineBanner'
import { router } from './router'
import { UpdatePrompt } from './UpdatePrompt'

export function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
      <OfflineBanner />
      <UpdatePrompt />
    </AppProviders>
  )
}
