import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

function Klienti() {
  const [klienti, setKlienti] = useState([])
  const [loading, setLoading] = useState(true)
  const [zobrazitFormular, setZobrazitFormular] = useState(false)
  const [novy, setNovy] = useState({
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
  })

  useEffect(() => {
    nactiKlienty()
  }, [])

  async function nactiKlienty() {
  setLoading(true)
  const { data, error } = await supabase.from('klienti').select('*').order('created_at', { ascending: false })
  console.log('DATA:', data)
  console.log('ERROR:', error)
  if (!error) setKlienti(data)
  setLoading(false)
}

  async function pridejKlienta() {
    const zaznam = { ...novy }
    if (zaznam.same_adresy) zaznam.fakturacni_adresa = zaznam.adresa
    const { error } = await supabase.from('klienti').insert([zaznam])
    if (!error) {
      setZobrazitFormular(false)
      setNovy({ typ: 'fyzicka', jmeno: '', nazev_firmy: '', ico: '', dic: '', telefon: '', email: '', adresa: '', fakturacni_adresa: '', same_adresy: true })
      nactiKlienty()
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Klienti</h1>
        <button
          onClick={() => setZobrazitFormular(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          + Nový klient
        </button>
      </div>

      {/* Formulář pro nového klienta */}
      {zobrazitFormular && (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Nový klient</h2>

          {/* Přepínátko typ klienta */}
          <div className="flex items-center gap-3 mb-4">
            <span className={novy.typ === 'fyzicka' ? 'font-semibold text-blue-600' : 'text-gray-500'}>Fyzická osoba</span>
            <div
              onClick={() => setNovy({ ...novy, typ: novy.typ === 'fyzicka' ? 'pravnicka' : 'fyzicka' })}
              className={`w-12 h-6 rounded-full cursor-pointer transition-colors ${novy.typ === 'pravnicka' ? 'bg-blue-600' : 'bg-gray-300'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full mt-0.5 transition-transform ${novy.typ === 'pravnicka' ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </div>
            <span className={novy.typ === 'pravnicka' ? 'font-semibold text-blue-600' : 'text-gray-500'}>Právnická osoba</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {novy.typ === 'fyzicka' ? (
              <input placeholder="Jméno a příjmení" value={novy.jmeno}
                onChange={e => setNovy({ ...novy, jmeno: e.target.value })}
                className="border rounded-lg p-2 col-span-2" />
            ) : (
              <>
                <input placeholder="Název firmy" value={novy.nazev_firmy}
                  onChange={e => setNovy({ ...novy, nazev_firmy: e.target.value })}
                  className="border rounded-lg p-2 col-span-2" />
                <input placeholder="IČO" value={novy.ico}
                  onChange={e => setNovy({ ...novy, ico: e.target.value })}
                  className="border rounded-lg p-2" />
                <input placeholder="DIČ" value={novy.dic}
                  onChange={e => setNovy({ ...novy, dic: e.target.value })}
                  className="border rounded-lg p-2" />
              </>
            )}
            <input placeholder="Telefon" value={novy.telefon}
              onChange={e => setNovy({ ...novy, telefon: e.target.value })}
              className="border rounded-lg p-2" />
            <input placeholder="Email" value={novy.email}
              onChange={e => setNovy({ ...novy, email: e.target.value })}
              className="border rounded-lg p-2" />
            <input placeholder="Adresa" value={novy.adresa}
              onChange={e => setNovy({ ...novy, adresa: e.target.value })}
              className="border rounded-lg p-2 col-span-2" />

            {novy.typ === 'pravnicka' && (
              <>
                <label className="flex items-center gap-2 col-span-2">
                  <input type="checkbox" checked={novy.same_adresy}
                    onChange={e => setNovy({ ...novy, same_adresy: e.target.checked })} />
                  Fakturační adresa = sídlo
                </label>
                {!novy.same_adresy && (
                  <input placeholder="Fakturační adresa" value={novy.fakturacni_adresa}
                    onChange={e => setNovy({ ...novy, fakturacni_adresa: e.target.value })}
                    className="border rounded-lg p-2 col-span-2" />
                )}
              </>
            )}
          </div>

          <div className="flex gap-3 mt-4">
            <button onClick={pridejKlienta}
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

      {/* Seznam klientů */}
      {loading ? (
        <p className="text-gray-500">Načítám...</p>
      ) : klienti.length === 0 ? (
        <p className="text-gray-500">Zatím žádní klienti. Přidej prvního! 👆</p>
      ) : (
        <div className="flex flex-col gap-3">
          {klienti.map(k => (
            <div key={k.id} className="bg-white rounded-xl shadow p-4 flex justify-between items-center">
              <div>
                <p className="font-semibold">{k.typ === 'fyzicka' ? k.jmeno : k.nazev_firmy}</p>
                <p className="text-gray-500 text-sm">{k.telefon} · {k.email}</p>
                <p className="text-gray-500 text-sm">{k.adresa}</p>
              </div>
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                {k.typ === 'fyzicka' ? 'Fyzická osoba' : 'Právnická osoba'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Klienti