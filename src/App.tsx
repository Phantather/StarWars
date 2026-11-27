import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ResourceBrowser } from './components/ResourceBrowser'
import { PEOPLE, PLANETS, SPECIES } from './config/resources'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'

export default function App() {
  /*
   * Each collection is mounted twice — bare and with an `:id` — and both
   * routes share one element instance, so stepping from /planets to
   * /planets/3 updates the browser in place instead of remounting it (and
   * refetching the whole index).
   */
  const planets = <ResourceBrowser descriptor={PLANETS} />
  const people = <ResourceBrowser descriptor={PEOPLE} />
  const species = <ResourceBrowser descriptor={SPECIES} />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />

        <Route path="planets" element={planets} />
        <Route path="planets/:id" element={planets} />

        <Route path="people" element={people} />
        <Route path="people/:id" element={people} />

        <Route path="species" element={species} />
        <Route path="species/:id" element={species} />

        {/* The pre-rewrite app used /peoples; keep old links working. */}
        <Route path="peoples" element={<Navigate to="/people" replace />} />
        <Route path="peoples/:id" element={<Navigate to="/people" replace />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
