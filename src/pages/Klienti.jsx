import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const prazdnyKlient = {
  typ: 'fyzicka',
  jmeno: '',
  nazev_firmy: '',
  ico: '',
  dic: '',
  telefon: '',
  email: '',
  adresa: '',
  fakturacni_adresa: '',
  same_adresy: true,
}

function FormularKlienta({ data, onChange, onUlozit, onZrusit, nadpis }) {
  return (
    <div className="bg-white rounded-xl shadow p-6 mb-6">
      <h2 className="text-lg font-semibold mb-4">{nadpis}</h2>

      <div className="flex items-center gap-3 mb-4">
        <span className={data.typ === 'fyzicka' ? 'font-semibold text-blue-600' : 'text-gray-500'}>Fyzická osoba</span>
        <div
          onClick={() => onChange({ ...data, typ: data.typ === 'fyzicka' ? 'pravnicka' : 'fyzicka' })}
          className={`w-12 h-6 rounded-full cursor-pointer transition-colors ${data.typ === 'pravnicka' ? 'bg-blue-600' : 'bg-gray-300'}`}
        >
          <div className={`w-5 h-5 bg-white rounded-full mt-0.5 transition-transform ${data.typ === 'pravnicka' ? 'translate-x-6' : 'translate-x-0.5'}`} />
        </div>
        <span className={data.typ === 'pravnicka' ? 'font-semibold text-blue-600' : 'text-gray-500'}>Právnická osoba</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {data.typ === 'fyzicka' ? (
          <input placeholder="Jméno a příjmení" value={data.jmeno}
            onChange={e => onChange({ ...data, jmeno: e.target.value })}
            className="border rounded-lg p-2 col-span-full" />
        ) : (
          <>
            <input placeholder="Název firmy" value={data.nazev_firmy}
              onChange={e => onChange({ ...data, nazev_firmy: e.target.value })}
              className="border rounded-lg p-2 col-span-full" />
            <input placeholder="IČO" value={data.ico}
              onChange={e => onChange({ ...data, ico: e.target.value })}
              className="border rounded-lg p-2" />
            <input placeholder="DIČ" value={data.dic}
              onChange={e => onChange({ ...data, dic: e.target.value })}
              className="border rounded-lg p-2" />
          </>
        )}
        <input placeholder="Telefon" value={data.telefon}
          onChange={e => onChange({ ...data, telefon: e.target.value })}
          className="border rounded-lg p-2" />
        <input placeholder="Email" value={data.email}
          onChange={e => onChange({ ...data, email: e.target.value })}
          className="border rounded-lg p-2" />
        <input placeholder="Adresa" value={data.adresa}
          onChange={e => onChange({ ...data, adresa: e.target.value })}
          className="border rounded-lg p-2 col-span-full" />

        {data.typ === 'pravnicka' && (
          <>
            <label className="flex items-center gap-2 col-span-full">
              <input type="checkbox" checked={data.same_adresy}
                onChange={e => onChange({ ...data, same_adresy: e.target.checked })} />
              Fakturační adresa = sídlo
            </label>
            {!data.same_adresy && (
              <input placeholder="Fakturační adresa" value={data.fakturacni_adresa}
                onChange={e => onChange({ ...data, fakturacni_adresa: e.target.value })}
                className="border rounded-lg p-2 col-span-full" />
            )}
          </>
        )}
      </div>

      <div className="flex gap-3 mt-4">
        <button onClick={onUlozit}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          Uložit
        </button>
        <button onClick={onZrusit}
          className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300">
          Zrušit
        </button>
      </div>
    </div>
  )
}

function Klienti() {
  const location = useLocation()
  const navigate = useNavigate()
  const [klienti, setKlienti] = useState([])
  const [loading, setLoading] = useState(true)
  const [zobrazitFormular, setZobrazitFormular] = useState(false)
  const [novy, setNovy] = useState(prazdnyKlient)
  const [editujiciId, setEditujiciId] = useState(null)
  const [editForm, setEditForm] = useState({})

  useEffect(() => {
    nactiKlienty()
  }, [])

  useEffect(() => {
    if (location.state?.openForm) {
      setZobrazitFormular(true)
      setEditujiciId(null)
      navigate(location.pathname, { replace: true, state: {} })
    }
  }, [location.state])

  async function nactiKlienty() {
    setLoading(true)
    const { data, error } = await supabase.from('klienti').select('*').order('created_at', { ascending: false })
    if (!error) setKlienti(data)
    setLoading(false)
  }

  async function pridejKlienta() {
    const zaznam = { ...novy }
    if (zaznam.same_adresy) zaznam.fakturacni_adresa = zaznam.adresa
    const { error } = await supabase.from('klienti').insert([zaznam])
    if (!error) {
      setZobrazitFormular(false)
      setNovy(prazdnyKlient)
      nactiKlienty()
    }
  }

  function zacniEditovat(k) {
    setEditujiciId(k.id)
    setEditForm({ ...k })
    setZobrazitFormular(false)
  }

  async function ulozKlienta() {
    const zaznam = { ...editForm }
    if (zaznam.same_adresy) zaznam.fakturacni_adresa = zaznam.adresa
    const { error } = await supabase.from('klienti').update(zaznam).eq('id', editujiciId)
    if (!error) {
      setEditujiciId(null)
      nactiKlienty()
    }
  }

  async function smazKlienta(id) {
    if (!confirm('Opravdu smazat tohoto klienta?')) return
    await supabase.from('klienti').delete().eq('id', id)
    nactiKlienty()
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Klienti</h1>
        <button
          onClick={() => { setZobrazitFormular(true); setEditujiciId(null) }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          + Nový klient
        </button>
      </div>

      {zobrazitFormular && (
        <FormularKlienta
          data={novy}
          onChange={setNovy}
          onUlozit={pridejKlienta}
          onZrusit={() => setZobrazitFormular(false)}
          nadpis="Nový klient"
        />
      )}

      {loading ? (
        <p className="text-gray-500">Načítám...</p>
      ) : klienti.length === 0 ? (
        <p className="text-gray-500">Zatím žádní klienti. Přidej prvního! 👆</p>
      ) : (
        <div className="flex flex-col gap-3">
          {klienti.map(k => (
            <div key={k.id}>
              {editujiciId === k.id ? (
                <FormularKlienta
                  data={editForm}
                  onChange={setEditForm}
                  onUlozit={ulozKlienta}
                  onZrusit={() => setEditujiciId(null)}
                  nadpis="Upravit klienta"
                />
              ) : (
                <div className="bg-white rounded-xl shadow p-4 flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{k.typ === 'fyzicka' ? k.jmeno : k.nazev_firmy}</p>
                    <p className="text-gray-500 text-sm">{k.telefon}{k.telefon && k.email ? ' · ' : ''}{k.email}</p>
                    {k.adresa && <p className="text-gray-400 text-sm">{k.adresa}</p>}
                    {k.typ === 'pravnicka' && k.ico && (
                      <p className="text-gray-400 text-xs">IČO: {k.ico}{k.dic ? ` · DIČ: ${k.dic}` : ''}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2 ml-4">
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full whitespace-nowrap">
                      {k.typ === 'fyzicka' ? 'Fyzická osoba' : 'Právnická osoba'}
                    </span>
                    <div className="flex gap-3">
                      <button onClick={() => zacniEditovat(k)}
                        className="text-blue-500 hover:text-blue-700 text-sm">
                        ✏️ Upravit
                      </button>
                      <button onClick={() => smazKlienta(k.id)}
                        className="text-red-400 hover:text-red-600 text-sm">
                        🗑
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Klienti
