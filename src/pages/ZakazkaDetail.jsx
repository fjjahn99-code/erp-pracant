import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function ZakazkaDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [zakazka, setZakazka] = useState(null)
  const [material, setMaterial] = useState([])
  const [loading, setLoading] = useState(true)
  const [novyMaterial, setNovyMaterial] = useState({ nazev: '', cena: '' })
  const [pridavamMaterial, setPridavamMaterial] = useState(false)

  useEffect(() => {
    nactiZakazku()
    nactiMaterial()
  }, [id])

  async function nactiZakazku() {
    const { data } = await supabase
      .from('zakazky')
      .select('*, klienti(jmeno, nazev_firmy, typ, telefon, email, adresa)')
      .eq('id', id)
      .single()
    if (data) setZakazka(data)
    setLoading(false)
  }

  async function nactiMaterial() {
    const { data } = await supabase
      .from('material')
      .select('*')
      .eq('zakazka_id', id)
      .order('created_at', { ascending: true })
    if (data) setMaterial(data)
  }

  async function pridejMaterial() {
    if (!novyMaterial.nazev || !novyMaterial.cena) return
    const { error } = await supabase.from('material').insert([{
      zakazka_id: id,
      nazev: novyMaterial.nazev,
      cena: Number(novyMaterial.cena)
    }])
    if (!error) {
      setNovyMaterial({ nazev: '', cena: '' })
      setPridavamMaterial(false)
      nactiMaterial()
    }
  }

  async function smazMaterial(materialId) {
    await supabase.from('material').delete().eq('id', materialId)
    nactiMaterial()
  }

  function celkovaCena() {
    const sumMaterial = material.reduce((acc, m) => acc + Number(m.cena), 0)
    const prace = zakazka.typ_prace === 'hodinova'
      ? (zakazka.hodiny || 0) * (zakazka.sazba_za_hodinu || 0)
      : (zakazka.castka_za_praci || 0)
    return sumMaterial + prace
  }

  function jmenoKlienta(k) {
    if (!k) return '—'
    return k.typ === 'fyzicka' ? k.jmeno : k.nazev_firmy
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

  function barvaStat(stav) {
    switch (stav) {
      case 'poptavka': return 'bg-yellow-100 text-yellow-700'
      case 'probiha': return 'bg-blue-100 text-blue-700'
      case 'dokoncena': return 'bg-green-100 text-green-700'
      case 'vyfakturovana': return 'bg-gray-100 text-gray-600'
      default: return 'bg-gray-100 text-gray-600'
    }
  }

  if (loading) return <p className="text-gray-500 p-6">Načítám...</p>
  if (!zakazka) return <p className="text-gray-500 p-6">Zakázka nenalezena.</p>

  return (
    <div className="max-w-3xl mx-auto">
      {/* Zpět */}
      <button onClick={() => navigate('/zakazky')}
        className="text-blue-600 hover:underline mb-4 flex items-center gap-1">
        ← Zpět na zakázky
      </button>

      {/* Hlavička */}
      <div className="bg-white rounded-xl shadow p-6 mb-4">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-gray-400 text-sm">#{zakazka.cislo}</p>
            <h1 className="text-2xl font-bold">{zakazka.nazev}</h1>
            <p className="text-gray-500 mt-1">{jmenoKlienta(zakazka.klienti)}</p>
            {zakazka.klienti && (
              <p className="text-gray-400 text-sm">{zakazka.klienti.telefon} · {zakazka.klienti.email}</p>
            )}
          </div>
          <span className={`text-sm px-3 py-1 rounded-full ${barvaStat(zakazka.stav)}`}>
            {labelStav(zakazka.stav)}
          </span>
        </div>

        {/* Datumy */}
        <div className="grid grid-cols-2 gap-2 mt-4 text-sm text-gray-500">
          <p>📅 Založeno: <span className="text-gray-700">{zakazka.datum_zalozeni || '—'}</span></p>
          <p>🔨 První práce: <span className="text-gray-700">{zakazka.datum_prvni_prace || '—'}</span></p>
          <p>🔄 Poslední práce: <span className="text-gray-700">{zakazka.datum_posledni_prace || '—'}</span></p>
          <p>✅ Dokončeno: <span className="text-gray-700">{zakazka.datum_dokonceni || '—'}</span></p>
        </div>

        {/* Poznámky */}
        {zakazka.poznamky && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
            📝 {zakazka.poznamky}
          </div>
        )}
      </div>

      {/* Materiál */}
      <div className="bg-white rounded-xl shadow p-6 mb-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Materiál</h2>
          <button onClick={() => setPridavamMaterial(true)}
            className="text-blue-600 hover:underline text-sm">
            + Přidat položku
          </button>
        </div>

        {pridavamMaterial && (
          <div className="flex gap-2 mb-4">
            <input placeholder="Název položky" value={novyMaterial.nazev}
              onChange={e => setNovyMaterial({ ...novyMaterial, nazev: e.target.value })}
              className="border rounded-lg p-2 flex-1" />
            <input type="number" placeholder="Cena (Kč)" value={novyMaterial.cena}
              onChange={e => setNovyMaterial({ ...novyMaterial, cena: e.target.value })}
              className="border rounded-lg p-2 w-32" />
            <button onClick={pridejMaterial}
              className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700">
              Uložit
            </button>
            <button onClick={() => setPridavamMaterial(false)}
              className="bg-gray-200 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-300">
              Zrušit
            </button>
          </div>
        )}

        {material.length === 0 ? (
          <p className="text-gray-400 text-sm">Zatím žádný materiál.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {material.map(m => (
              <div key={m.id} className="flex justify-between items-center py-2 border-b last:border-0">
                <span className="text-gray-700">{m.nazev}</span>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{Number(m.cena).toLocaleString('cs-CZ')} Kč</span>
                  <button onClick={() => smazMaterial(m.id)}
                    className="text-red-400 hover:text-red-600 text-sm">
                    🗑
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Práce */}
      <div className="bg-white rounded-xl shadow p-6 mb-4">
        <h2 className="text-lg font-semibold mb-4">Práce</h2>
        {zakazka.typ_prace === 'hodinova' ? (
          <div className="flex justify-between text-gray-700">
            <span>{zakazka.hodiny} hod × {Number(zakazka.sazba_za_hodinu).toLocaleString('cs-CZ')} Kč/hod</span>
            <span className="font-semibold">{((zakazka.hodiny || 0) * (zakazka.sazba_za_hodinu || 0)).toLocaleString('cs-CZ')} Kč</span>
          </div>
        ) : (
          <div className="flex justify-between text-gray-700">
            <span>Jednorázová částka</span>
            <span className="font-semibold">{Number(zakazka.castka_za_praci).toLocaleString('cs-CZ')} Kč</span>
          </div>
        )}
      </div>

      {/* Celkem */}
      <div className="bg-blue-600 text-white rounded-xl shadow p-6">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold">Celkem</span>
          <span className="text-2xl font-bold">{celkovaCena().toLocaleString('cs-CZ')} Kč</span>
        </div>
      </div>
    </div>
  )
}

export default ZakazkaDetail