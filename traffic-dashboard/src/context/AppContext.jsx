import { createContext, useContext, useState } from 'react'

const AppContext = createContext()

export function AppProvider({ children }) {
  const [dark,        setDark]        = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [routeData,   setRouteData]   = useState(null)
  const [toasts,      setToasts]      = useState([])

  const addToast = (msg, type = 'info') => {
    const id = Date.now()
    setToasts(t => [...t, { id, msg, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500)
  }

  return (
    <AppContext.Provider value={{
      dark, setDark,
      sidebarOpen, setSidebarOpen,
      routeData, setRouteData,
      toasts, addToast,
    }}>
      <div className={dark ? 'dark' : ''}>
        {children}
      </div>
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
