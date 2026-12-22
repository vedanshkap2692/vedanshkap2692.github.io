import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import Site from './ink/Site'

// /desk is the first version of this site: one quiet 3D desk, kept because it
// is lovely. Everything else is the ink.
const Desk = lazy(async () => {
  await import('./styles.css')
  return import('./App')
})
const quiet = location.pathname.startsWith('/desk')
createRoot(document.getElementById('root')!).render(quiet ? <Suspense><Desk /></Suspense> : <Site />)
