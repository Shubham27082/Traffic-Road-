import { Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import Sidebar       from './components/Sidebar'
import Navbar        from './components/Navbar'
import Toast         from './components/Toast'
import HomePage      from './pages/HomePage'
import MapPage       from './pages/MapPage'
import DashboardPage from './pages/DashboardPage'

function Layout() {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-dark-900">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-hidden">
          <Routes>
            <Route path="/"          element={<HomePage />} />
            <Route path="/map"       element={<MapPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
          </Routes>
        </main>
      </div>
      <Toast />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Layout />
    </AppProvider>
  )
}
