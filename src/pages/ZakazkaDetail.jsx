import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function ZakazkaDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [zakazka, setZakazka] = useState(null)
  const [material, setMaterial] = useState([])
  const [klienti, setKlienti] = useState([])
  const [loading, setLoading] = useState(true)
  const [novyMaterial, setNovyMaterial] = useState({ nazev: '', cena: '' })
  const [pridavamMaterial, setPridavamMaterial] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [editForm, setEditForm] = useState({})

  useEffect(() => {
    nactiZakazku()
    nactiMaterial()
    nactiKlienty()
  }, [id])

  async function nactiZakazku() {
    const { data } = await supabase
      .from('zakazky')
      .select('*, klienti(jmeno, nazev_firmy, typ, telefon, email, adresa)')
      .eq('id', id)
      .single()
    if (data) {
      setZakazka(data)
      setEditForm({
        nazev: data.nazev || '',
        klient_id: data.klient_id || '',
        stav: data.stav || 'poptavka',
        datum_zalozeni: data.datum_zalozeni || '',
        datum_prvni_prace: data.datum_prvni_prace || '',
        datum_posledni_prace: data.datum_posledni_prace || '',
        datum_dokonceni: data.datum_dokonceni || '',
        typ_prace: data.typ_prace || 'hodinova',
        hodiny: data.hodiny ?? '',
        sazba_za_hodinu: data.sazba_za_hodinu ?? '',
        castka_za_praci: data.castka_za_praci ?? '',
        poznamky: data.poznamky || '',
      })
    }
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

  async function nactiKlienty() {
    const { data } = await supabase.from('klienti').select('*')
    if (data) setKlienti(data)
  }

  async function ulozZmeny() {
    const { error } = await supabase.from('zakazky').update({
      nazev: editForm.nazev,
      klient_id: editForm.klient_id || null,
      stav: editForm.stav,
      datum_zalozeni: editForm.datum_zalozeni || null,
      datum_prvni_prace: editForm.datum_prvni_prace || null,
      datum_posledni_prace: editForm.datum_posledni_prace || null,
      datum_dokonceni: editForm.datum_dokonceni || null,
      typ_prace: editForm.typ_prace,
      hodiny: editForm.hodiny !== '' ? Number(editForm.hodiny) : null,
      sazba_za_hodinu: editForm.sazba_za_hodinu !== '' ? Number(editForm.sazba_za_hodinu) : null,
      castka_za_praci: editForm.castka_za_praci !== '' ? Number(editForm.castka_za_praci) : null,
      poznamky: editForm.poznamky,
    }).eq('id', id)
    if (!error) {
      setEditMode(false)
      nactiZakazku()
    }
  }

  async function smazZakazku() {
    if (!confirm('Opravdu smazat tuto zakázku? Smažou se i všechny položky materiálu.')) return
    await supabase.from('material').delete().eq('zakazka_id', id)
    await supabase.from('zakazky').delete().eq('id', id)
    navigate('/zakazky')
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
      <button onClick={() => navigate('/zakazky')}
        className="text-blue-600 hover:underline mb-4 flex items-center gap-1">
        ← Zpět na zakázky
      </button>

      {/* Hlavička / editační formulář */}
      <div className="bg-white rounded-xl shadow p-6 mb-4">
        {editMode ? (
          <div>
            <h2 className="text-lg font-semibold mb-4">Upravit zakázku</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input placeholder="Název zakázky" value={editForm.nazev}
                onChange={e => setEditForm({ ...editForm, nazev: e.target.value })}
                className="border rounded-lg p-2 col-span-full" />

              <select value={editForm.klient_id}
                onChange={e => setEditForm({ ...editForm, klient_id: e.target.value })}
                className="border rounded-lg p-2 col-span-full">
                <option value="">-- Bez klienta --</option>
                {klienti.map(k => (
                  <option key={k.id} value={k.id}>
                    {k.typ === 'fyzicka' ? k.jmeno : k.nazev_firmy}
                  </option>
                ))}
              </select>

              <select value={editForm.stav}
                onChange={e => setEditForm({ ...editForm, stav: e.target.value })}
                className="border rounded-lg p-2">
                <option value="poptavka">Poptávka</option>
                <option value="probiha">Probíhá</option>
                <option value="dokoncena">Dokončena</option>
                <option value="vyfakturovana">Vyfakturována</option>
              </select>

              <input type="date" placeholder="Datum založení" value={editForm.datum_zalozeni}
                onChange={e => setEditForm({ ...editForm, datum_zalozeni: e.target.value })}
                className="border rounded-lg p-2" />

              <input type="date" placeholder="První práce" value={editForm.datum_prvni_prace}
                onChange={e => setEditForm({ ...editForm, datum_prvni_prace: e.target.value })}
                className="border rounded-lg p-2" />

              <input type="date" placeholder="Poslední práce" value={editForm.datum_posledni_prace}
                onChange={e => setEditForm({ ...editForm, datum_posledni_prace: e.target.value })}
                className="border rounded-lg p-2" />

              <input type="date" placeholder="Datum dokončení" value={editForm.datum_dokonceni}
                onChange={e => setEditForm({ ...editForm, datum_dokonceni: e.target.value })}
                className="border rounded-lg p-2" />

              <div className="col-span-full">
                <div className="flex items-center gap-3 mb-3">
                  <span className={editForm.typ_prace === 'hodinova' ? 'font-semibold text-blue-600' : 'text-gray-500'}>Hodinová</span>
                  <div
                    onClick={() => setEditForm({ ...editForm, typ_prace: editForm.typ_prace === 'hodinova' ? 'jednourazova' : 'hodinova' })}
                    className={`w-12 h-6 rounded-full cursor-pointer transition-colors ${editForm.typ_prace === 'jednourazova' ? 'bg-blue-600' : 'bg-gray-300'}`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full mt-0.5 transition-transform ${editForm.typ_prace === 'jednourazova' ? 'translate-x-6' : 'translate-x-0.5'}`} />
                  </div>
                  <span className={editForm.typ_prace === 'jednourazova' ? 'font-semibold text-blue-600' : 'text-gray-500'}>Jednorázová</span>
                </div>
                {editForm.typ_prace === 'hodinova' ? (
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="Počet hodin" value={editForm.hodiny}
                      onChange={e => setEditForm({ ...editForm, hodiny: e.target.value })}
                      className="border rounded-lg p-2" />
                    <input type="number" placeholder="Sazba/hod (Kč)" value={editForm.sazba_za_hodinu}
                      onChange={e => setEditForm({ ...editForm, sazba_za_hodinu: e.target.value })}
                      className="border rounded-lg p-2" />
                  </div>
                ) : (
                  <input type="number" placeholder="Částka za práci (Kč)" value={editForm.castka_za_praci}
                    onChange={e => setEditForm({ ...editForm, castka_za_praci: e.target.value })}
                    className="border rounded-lg p-2 w-full" />
                )}
              </div>

              <textarea placeholder="Poznámky" value={editForm.poznamky}
                onChange={e => setEditForm({ ...editForm, poznamky: e.target.value })}
                className="border rounded-lg p-2 col-span-full" rows={3} />
            </div>

            <div className="flex gap-3 mt-4">
              <button onClick={ulozZmeny}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                Uložit
              </button>
              <button onClick={() => setEditMode(false)}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300">
                Zrušit
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-400 text-sm">#{zakazka.cislo}</p>
                <h1 className="text-2xl font-bold">{zakazka.nazev}</h1>
                <p className="text-gray-500 mt-1">{jmenoKlienta(zakazka.klienti)}</p>
                {zakazka.klienti && (
                  <p className="text-gray-400 text-sm">{zakazka.klienti.telefon} · {zakazka.klienti.email}</p>
                )}
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={`text-sm px-3 py-1 rounded-full ${barvaStat(zakazka.stav)}`}>
                  {labelStav(zakazka.stav)}
                </span>
                <button onClick={() => setEditMode(true)}
                  className="text-sm text-blue-600 hover:underline">
                  ✏️ Upravit
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-4 text-sm text-gray-500">
              <p>📅 Založeno: <span className="text-gray-700">{zakazka.datum_zalozeni || '—'}</span></p>
              <p>🔨 První práce: <span className="text-gray-700">{zakazka.datum_prvni_prace || '—'}</span></p>
              <p>🔄 Poslední práce: <span className="text-gray-700">{zakazka.datum_posledni_prace || '—'}</span></p>
              <p>✅ Dokončeno: <span className="text-gray-700">{zakazka.datum_dokonceni || '—'}</span></p>
            </div>

            {zakazka.poznamky && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
                📝 {zakazka.poznamky}
              </div>
            )}
          </>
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
          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            <input placeholder="Název položky" value={novyMaterial.nazev}
              onChange={e => setNovyMaterial({ ...novyMaterial, nazev: e.target.value })}
              className="border rounded-lg p-2 flex-1" />
            <input type="number" placeholder="Cena (Kč)" value={novyMaterial.cena}
              onChange={e => setNovyMaterial({ ...novyMaterial, cena: e.target.value })}
              className="border rounded-lg p-2 sm:w-32" />
            <div className="flex gap-2">
              <button onClick={pridejMaterial}
                className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 flex-1 sm:flex-none">
                Uložit
              </button>
              <button onClick={() => setPridavamMaterial(false)}
                className="bg-gray-200 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-300 flex-1 sm:flex-none">
                Zrušit
              </button>
            </div>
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
      <div className="bg-blue-600 text-white rounded-xl shadow p-6 mb-4">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold">Celkem</span>
          <span className="text-2xl font-bold">{celkovaCena().toLocaleString('cs-CZ')} Kč</span>
        </div>
      </div>

      {/* Smazat zakázku */}
      <div className="flex justify-end">
        <button onClick={smazZakazku}
          className="text-red-500 hover:text-red-700 text-sm py-2">
          🗑 Smazat zakázku
        </button>
      </div>
    </div>
  )
}

export default ZakazkaDetail
