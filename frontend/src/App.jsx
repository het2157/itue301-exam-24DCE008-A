import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import NavBar from './components/NavBar'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import BookParcelPage from './pages/BookParcelPage'
import MyParcelsPage from './pages/MyParcelsPage'

const AgentPanel = lazy(() => import('./pages/AgentPanel'))

export default function App() {
  return <><NavBar /><main><Routes>
    <Route path="/" element={<LoginPage />} />
    <Route path="/agent-login" element={<LoginPage key="agent" agent />} />
    <Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} />
    <Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} />
    <Route path="/agent" element={<ProtectedRoute agentOnly><Suspense fallback={<p>Loading agent tools…</p>}><AgentPanel /></Suspense></ProtectedRoute>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></main></>
}
