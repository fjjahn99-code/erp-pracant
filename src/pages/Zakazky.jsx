import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function Zakazky() {
  const navigate = useNavigate()
  const location = useLocation()
  const [zakazky, setZakazky] = useState([])
  const [klienti, setKlienti] = useState([])
  const [loading, setLoading] = useState(true)
  const [zobrazitFormular, setZobrazitFormular] = useState(false)
  const [nova, setNova] = useState({
    nazev: '',
    klient_id: '',
    stav: 'poptavka',
    datum_zalozeni: new Date().toISOString().split('T')[0],
    datum_prvni_prace: '',
    datum_posledni_prace: '',
    datum_dokonceni: '',
    typ_prace: 'hodinova',
    hodiny: '',
    sazba_za_hodinu: '',
    castka_za_praci: '',
    poznamky: '',
  })

  useEffect(() => {
    nactiZakazky()
    nactiKlienty()
  }, [])

  useEffect(() => {
    if (location.state?.openForm) {
      setZobrazitFormular(true)
      navigate(location.pathname, { replace: true, state: {} })
    }
  }, [location.state])

  async function nactiZakazky() {
    setLoading(true)
    const { data, error } = await supabase
      .from('zakazky')
      .select('*, klienti(jmeno, nazev_firmy, typ)')
      .order('created_at', { ascending: false })
    if (!error) setZakazky(data)
    setLoading(false)
  }

  async function nactiKlienty() {
    const { data } = await supabase.from('klienti').select('*')
    if (data) setKlienti(data)
  }

  async function generujCislo() {
    const [{ count }, { data: nas }] = await Promise.all([
      supabase.from('zakazky').select('*', { count: 'exact', head: true }),
      supabase.from('nastaveni').select('format_cislovani, zkratka').maybeSingle(),
    ])
    const poradi = (count ?? 0) + 1
    const format = nas?.format_cislovani ?? '001'
    const zkratka = nas?.zkratka ?? ''
    switch (format) {
      case 'ZAK':
        return `ZAK-${zkratka}-${String(poradi).padStart(3, '0')}`
      case 'ROK':
        return `${new Date().getFullYear()}${String(poradi).padStart(4, '0')}`
      default:
        return String(poradi).padStart(3, '0')
    }
  }

  async function pridejZakazku() {
  const cislo = await generujCislo()
  const zaznam = {
    ...nova,
    cislo,
    klient_id: nova.klient_id || null,
    hodiny: nova.hodiny !== '' ? Number(nova.hodiny) : null,
    sazba_za_hodinu: nova.sazba_za_hodinu !== '' ? Number(nova.sazba_za_hodinu) : null,
    castka_za_praci: nova.castka_za_praci !== '' ? Number(nova.castka_za_praci) : null,
    datum_prvni_prace: nova.datum_prvni_prace || null,
    datum_posledni_prace: nova.datum_posledni_prace || null,
    datum_dokonceni: nova.datum_dokonceni || null,
  }
  const { error } = await supabase.from('zakazky').insert([zaznam])
  if (error) {
    console.log('CHYBA:', JSON.stringify(error))
  } else {
    setZobrazitFormular(false)
    setNova({
      nazev: '', klient_id: '', stav: 'poptavka',
      datum_zalozeni: new Date().toISOString().split('T')[0],
      datum_prvni_prace: '', datum_posledni_prace: '', datum_dokonceni: '',
      typ_prace: 'hodinova', hodiny: '', sazba_za_hodinu: '', castka_za_praci: '', poznamky: ''
    })
    nactiZakazky()
  }
}

  function jmenoKlienta(k) {
    if (!k) return '—'
    return k.typ === 'fyzicka' ? k.jmeno : k.nazev_firmy
  }

  function barvaStat(stav) {
    switch (stav) {
      case 'poptavka': return 'bg-yellow-100 text-yellow-700'
      case 'probiha': return 'bg-blue-100 text-blue-700'
      case 'dokoncena': return 'bg-green-100 text-green-700'
      case 'vyfakturovana': return 'bg-gray-100 text-gray-600'
      default: return 'bg-gray-100 text-gray-600'
    }
  }

  function labelStav(stav) {
    switch (stav) {
      case 'poptavka': return 'Poptávka'
      case 'probiha': return 'Probíhá'
      case 'dokoncena': return 'Dokončena'
      case 'vyfakturovana': return 'Vyfakturována'
      default: return stav
    }
  }

  function celkovaCena(z) {
    const material = 0
    const prace = z.typ_prace === 'hodinova'
      ? (z.hodiny || 0) * (z.sazba_za_hodinu || 0)
      : (z.castka_za_praci || 0)
    return material + prace
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Zakázky</h1>
        <button
          onClick={() => setZobrazitFormular(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          + Nová zakázka
        </button>
      </div>

      {/* Formulář */}
      {zobrazitFormular && (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Nová zakázka</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input placeholder="Název zakázky" value={nova.nazev}
              onChange={e => setNova({ ...nova, nazev: e.target.value })}
              className="border rounded-lg p-2 col-span-full" />

            <select value={nova.klient_id}
              onChange={e => setNova({ ...nova, klient_id: e.target.value })}
              className="border rounded-lg p-2 col-span-full">
              <option value="">-- Vyber klienta --</option>
              {klienti.map(k => (
                <option key={k.id} value={k.id}>
                  {k.typ === 'fyzicka' ? k.jmeno : k.nazev_firmy}
                </option>
              ))}
            </select>

            <select value={nova.stav}
              onChange={e => setNova({ ...nova, stav: e.target.value })}
              className="border rounded-lg p-2">
              <option value="poptavka">Poptávka</option>
              <option value="probiha">Probíhá</option>
              <option value="dokoncena">Dokončena</option>
              <option value="vyfakturovana">Vyfakturována</option>
            </select>

            <input type="date" placeholder="Datum založení" value={nova.datum_zalozeni}
              onChange={e => setNova({ ...nova, datum_zalozeni: e.target.value })}
              className="border rounded-lg p-2" />

            <input type="date" placeholder="První práce" value={nova.datum_prvni_prace}
              onChange={e => setNova({ ...nova, datum_prvni_prace: e.target.value })}
              className="border rounded-lg p-2" />

            <input type="date" placeholder="Poslední práce" value={nova.datum_posledni_prace}
              onChange={e => setNova({ ...nova, datum_posledni_prace: e.target.value })}
              className="border rounded-lg p-2" />

            {/* Přepínátko typ práce */}
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-3">
                <span className={nova.typ_prace === 'hodinova' ? 'font-semibold text-blue-600' : 'text-gray-500'}>Hodinová</span>
                <div
                  onClick={() => setNova({ ...nova, typ_prace: nova.typ_prace === 'hodinova' ? 'jednourazova' : 'hodinova' })}
                  className={`w-12 h-6 rounded-full cursor-pointer transition-colors ${nova.typ_prace === 'jednourazova' ? 'bg-blue-600' : 'bg-gray-300'}`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full mt-0.5 transition-transform ${nova.typ_prace === 'jednourazova' ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </div>
                <span className={nova.typ_prace === 'jednourazova' ? 'font-semibold text-blue-600' : 'text-gray-500'}>Jednorázová</span>
              </div>

              {nova.typ_prace === 'hodinova' ? (
                <div className="grid grid-cols-2 gap-4">
                  <input type="number" placeholder="Počet hodin" value={nova.hodiny}
                    onChange={e => setNova({ ...nova, hodiny: e.target.value })}
                    className="border rounded-lg p-2" />
                  <input type="number" placeholder="Sazba/hod (Kč)" value={nova.sazba_za_hodinu}
                    onChange={e => setNova({ ...nova, sazba_za_hodinu: e.target.value })}
                    className="border rounded-lg p-2" />
                </div>
              ) : (
                <input type="number" placeholder="Částka za práci (Kč)" value={nova.castka_za_praci}
                  onChange={e => setNova({ ...nova, castka_za_praci: e.target.value })}
                  className="border rounded-lg p-2 w-full" />
              )}
            </div>

            <textarea placeholder="Poznámky" value={nova.poznamky}
              onChange={e => setNova({ ...nova, poznamky: e.target.value })}
              className="border rounded-lg p-2 col-span-full" rows={3} />
          </div>

          <div className="flex gap-3 mt-4">
            <button onClick={pridejZakazku}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              Uložit
            </button>
            <button onClick={() => setZobrazitFormular(false)}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300">
              Zrušit
            </button>
          </div>
        </div>
      )}

      {/* Seznam zakázek */}
      {loading ? (
        <p className="text-gray-500">Načítám...</p>
      ) : zakazky.length === 0 ? (
        <p className="text-gray-500">Zatím žádné zakázky. Přidej první! 👆</p>
      ) : (
        <div className="flex flex-col gap-3">
          {zakazky.map(z => (
            <div key={z.id} onClick={() => navigate(`/zakazky/${z.id}`)} className="bg-white rounded-xl shadow p-4 cursor-pointer hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-lg">{z.cislo} · {z.nazev}</p>
                  <p className="text-gray-500 text-sm">{jmenoKlienta(z.klienti)}</p>
                  <p className="text-gray-400 text-xs mt-1">Založeno: {z.datum_zalozeni}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full ${barvaStat(z.stav)}`}>
                    {labelStav(z.stav)}
                  </span>
                  <span className="text-sm font-semibold text-green-600">
                    {celkovaCena(z).toLocaleString('cs-CZ')} Kč
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Zakazky