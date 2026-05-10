import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

function Nastaveni() {
  const [nastaveni, setNastaveni] = useState({
    nazev_firmy: '',
    format_cislovani: '001',
    zkratka: '',
    vychozi_sazba: '',
  })
  const [ulozeno, setUlozeno] = useState(false)

  useEffect(() => {
    nactiNastaveni()
  }, [])

  async function nactiNastaveni() {
  const { data } = await supabase.from('nastaveni').select('*')
  if (data && data.length > 0) setNastaveni(data[0])
}

  async function ulozNastaveni() {
  const zaznam = {
    ...nastaveni,
    vychozi_sazba: nastaveni.vychozi_sazba !== '' ? Number(nastaveni.vychozi_sazba) : null,
  }
  const { data } = await supabase.from('nastaveni').select('*')
  if (data && data.length > 0) {
    await supabase.from('nastaveni').update(zaznam).eq('id', data[0].id)
  } else {
    await supabase.from('nastaveni').insert([zaznam])
  }
  setUlozeno(true)
  setTimeout(() => setUlozeno(false), 2000)
}

  function nahledCisla() {
    switch (nastaveni.format_cislovani) {
      case '001': return '001, 002, 003...'
      case 'ZAK': return `ZAK-${nastaveni.zkratka || 'XX'}-001, ZAK-${nastaveni.zkratka || 'XX'}-002...`
      case 'ROK': return `${new Date().getFullYear()}001, ${new Date().getFullYear()}002...`
      default: return ''
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Nastavení</h1>

      <div className="bg-white rounded-xl shadow p-6 mb-4">
        <h2 className="text-lg font-semibold mb-4">Firma</h2>
        <div className="flex flex-col gap-3">
          <input placeholder="Název firmy / jméno" value={nastaveni.nazev_firmy}
            onChange={e => setNastaveni({ ...nastaveni, nazev_firmy: e.target.value })}
            className="border rounded-lg p-2" />
          <input type="number" placeholder="Výchozí hodinová sazba (Kč)" value={nastaveni.vychozi_sazba}
            onChange={e => setNastaveni({ ...nastaveni, vychozi_sazba: e.target.value })}
            className="border rounded-lg p-2" />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Číslování zakázek</h2>

        <div className="flex flex-col gap-3 mb-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="radio" name="format" value="001"
              checked={nastaveni.format_cislovani === '001'}
              onChange={e => setNastaveni({ ...nastaveni, format_cislovani: e.target.value })} />
            <span>001, 002, 003...</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="radio" name="format" value="ZAK"
              checked={nastaveni.format_cislovani === 'ZAK'}
              onChange={e => setNastaveni({ ...nastaveni, format_cislovani: e.target.value })} />
            <span>ZAK-[zkratka]-001...</span>
          </label>
          {nastaveni.format_cislovani === 'ZAK' && (
            <input placeholder="Zkratka (např. PN pro Petr Novák)" value={nastaveni.zkratka}
              onChange={e => setNastaveni({ ...nastaveni, zkratka: e.target.value.toUpperCase() })}
              className="border rounded-lg p-2 ml-6 w-64" maxLength={5} />
          )}
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="radio" name="format" value="ROK"
              checked={nastaveni.format_cislovani === 'ROK'}
              onChange={e => setNastaveni({ ...nastaveni, format_cislovani: e.target.value })} />
            <span>{new Date().getFullYear()}001, {new Date().getFullYear()}002...</span>
          </label>
        </div>

        <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
          Náhled: <span className="font-semibold text-blue-600">{nahledCisla()}</span>
        </div>
      </div>

      <button onClick={ulozNastaveni}
        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 w-full font-semibold">
        {ulozeno ? '✅ Uloženo!' : 'Uložit nastavení'}
      </button>
    </div>
  )
}

export default Nastaveni