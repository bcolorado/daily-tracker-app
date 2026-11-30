import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigErrorScreen } from './app/ConfigErrorScreen'
import { invalidEnvKeys } from './shared/lib/env'
import './index.css'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element #root not found')
const root = createRoot(rootElement)

if (invalidEnvKeys.length > 0) {
  root.render(<ConfigErrorScreen keys={invalidEnvKeys} />)
} else {
  // Loaded lazily so the Supabase client is only created with a valid environment.
  void import('./app/App').then(({ App }) => {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
}
