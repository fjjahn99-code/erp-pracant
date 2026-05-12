import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Zakazky from './pages/Zakazky'
import ZakazkaDetail from './pages/ZakazkaDetail'
import Klienti from './pages/Klienti'
import Kalendar from './pages/Kalendar'
import Nastaveni from './pages/Nastaveni'
import FAB from './components/FAB'

function AppRouter() {
  const { user, loading } = useAuth()
  const [nazevFirmy, setNazevFirmy] = useState('ERP Pracant')

  useEffect(() => {
    if (!user) return
    supabase.from('nastaveni').select('nazev_firmy').single()
      .then(({ data }) => { if (data?.nazev_firmy) setNazevFirmy(data.nazev_firmy) })
  }, [user])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-500">Načítám...</p>
      </div>
    )
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/registrace" element={<Register />} />
        <Route path="*" element={<Login />} />
      </Routes>
    )
  }

  async function odhlasit() {
    await supabase.auth.signOut()
  }

  const desktopLink = ({ isActive }) =>
    isActive ? 'text-blue-600 font-semibold' : 'text-gray-600 hover:text-blue-500'

  const mobileLink = ({ isActive }) =>
    `flex flex-col items-center justify-center flex-1 py-2 text-xs gap-0.5 ${isActive ? 'text-blue-600' : 'text-gray-500'}`

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Desktop navigace */}
      <nav className="bg-white shadow-md px-6 py-3 hidden md:flex items-center gap-6">
        <span className="text-blue-600 font-bold text-xl mr-4">⚙️ {nazevFirmy}</span>
        <NavLink to="/" end className={desktopLink}>Dashboard</NavLink>
        <NavLink to="/zakazky" className={desktopLink}>Zakázky</NavLink>
        <NavLink to="/klienti" className={desktopLink}>Klienti</NavLink>
        <NavLink to="/kalendar" className={desktopLink}>Kalendář</NavLink>
        <NavLink to="/nastaveni" className={desktopLink}>Nastavení</NavLink>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-gray-400 text-sm">{user.email}</span>
          <button
            onClick={odhlasit}
            className="text-sm text-gray-600 hover:text-red-500 border border-gray-200 px-3 py-1 rounded-lg hover:border-red-300 transition-colors"
          >
            Odhlásit
          </button>
        </div>
      </nav>

      {/* Mobilní horní lišta */}
      <div className="bg-white shadow-md px-4 py-3 flex md:hidden items-center justify-between">
        <span className="text-blue-600 font-bold text-lg">⚙️ {nazevFirmy}</span>
        <button onClick={odhlasit} className="text-sm text-gray-500 hover:text-red-500">
          Odhlásit
        </button>
      </div>

      <main className="p-4 md:p-6 pb-20 md:pb-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/zakazky" element={<Zakazky />} />
          <Route path="/zakazky/:id" element={<ZakazkaDetail />} />
          <Route path="/klienti" element={<Klienti />} />
          <Route path="/kalendar" element={<Kalendar />} />
          <Route path="/nastaveni" element={<Nastaveni />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      <FAB />

      {/* Mobilní spodní navigace */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex md:hidden z-50">
        <NavLink to="/" end className={mobileLink}>
          <span>🏠</span><span>Dashboard</span>
        </NavLink>
        <NavLink to="/zakazky" className={mobileLink}>
          <span>📋</span><span>Zakázky</span>
        </NavLink>
        <NavLink to="/klienti" className={mobileLink}>
          <span>👥</span><span>Klienti</span>
        </NavLink>
        <NavLink to="/kalendar" className={mobileLink}>
          <span>📅</span><span>Kalendář</span>
        </NavLink>
        <NavLink to="/nastaveni" className={mobileLink}>
          <span>⚙️</span><span>Nastavení</span>
        </NavLink>
      </nav>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
