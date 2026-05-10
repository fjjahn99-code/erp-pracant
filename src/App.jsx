import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Dashboard from './pages/Dashboard'
import Zakazky from './pages/Zakazky'
import ZakazkaDetail from './pages/ZakazkaDetail'
import Klienti from './pages/Klienti'
import Kalendar from './pages/Kalendar'
import Nastaveni from './pages/Nastaveni'

function App() {
  const [nazevFirmy, setNazevFirmy] = useState('ERP Pracant')

  useEffect(() => {
    async function nactiNazev() {
      const { data } = await supabase.from('nastaveni').select('nazev_firmy').single()
      if (data?.nazev_firmy) setNazevFirmy(data.nazev_firmy)
    }
    nactiNazev()
  }, [])

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-100">
        <nav className="bg-white shadow-md px-6 py-3 flex items-center gap-6">
          <span className="text-blue-600 font-bold text-xl mr-4">⚙️ {nazevFirmy}</span>
          <NavLink to="/" end className={({ isActive }) =>
            isActive ? "text-blue-600 font-semibold" : "text-gray-600 hover:text-blue-500"
          }>Dashboard</NavLink>
          <NavLink to="/zakazky" className={({ isActive }) =>
            isActive ? "text-blue-600 font-semibold" : "text-gray-600 hover:text-blue-500"
          }>Zakázky</NavLink>
          <NavLink to="/klienti" className={({ isActive }) =>
            isActive ? "text-blue-600 font-semibold" : "text-gray-600 hover:text-blue-500"
          }>Klienti</NavLink>
          <NavLink to="/kalendar" className={({ isActive }) =>
            isActive ? "text-blue-600 font-semibold" : "text-gray-600 hover:text-blue-500"
          }>Kalendář</NavLink>
          <NavLink to="/nastaveni" className={({ isActive }) =>
            isActive ? "text-blue-600 font-semibold" : "text-gray-600 hover:text-blue-500"
          }>Nastavení</NavLink>
        </nav>

        <main className="p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/zakazky" element={<Zakazky />} />
            <Route path="/zakazky/:id" element={<ZakazkaDetail />} />
            <Route path="/klienti" element={<Klienti />} />
            <Route path="/kalendar" element={<Kalendar />} />
            <Route path="/nastaveni" element={<Nastaveni />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App