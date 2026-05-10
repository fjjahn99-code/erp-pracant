import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

function Dashboard() {
  const [stats, setStats] = useState({
    celkemZakazek: 0,
    probihaZakazek: 0,
    celkemKlientu: 0,
    nevyfakturovano: 0,
  })

  useEffect(() => {
    nactiStats()
  }, [])

  async function nactiStats() {
    const { data: zakazky } = await supabase.from('zakazky').select('*, material(cena)')
    const { data: klienti } = await supabase.from('klienti').select('id')

    if (zakazky) {
      const probiha = zakazky.filter(z => z.stav === 'probiha').length
      const nevyfakturovano = zakazky
        .filter(z => z.stav !== 'vyfakturovana')
        .reduce((acc, z) => {
          const mat = z.material?.reduce((s, m) => s + Number(m.cena), 0) || 0
          const prace = z.typ_prace === 'hodinova'
            ? (z.hodiny || 0) * (z.sazba_za_hodinu || 0)
            : (z.castka_za_praci || 0)
          return acc + mat + prace
        }, 0)

      setStats({
        celkemZakazek: zakazky.length,
        probihaZakazek: probiha,
        celkemKlientu: klienti?.length || 0,
        nevyfakturovano,
      })
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-500 text-sm">Celkem zakázek</p>
          <p className="text-3xl font-bold text-blue-600">{stats.celkemZakazek}</p>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-500 text-sm">Probíhající zakázky</p>
          <p className="text-3xl font-bold text-green-600">{stats.probihaZakazek}</p>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-500 text-sm">Celkem klientů</p>
          <p className="text-3xl font-bold text-purple-600">{stats.celkemKlientu}</p>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-500 text-sm">Nevyfakturováno</p>
          <p className="text-3xl font-bold text-red-500">{stats.nevyfakturovano.toLocaleString('cs-CZ')} Kč</p>
        </div>
      </div>
    </div>
  )
}

export default Dashboard