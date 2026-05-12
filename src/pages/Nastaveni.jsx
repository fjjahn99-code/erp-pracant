import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

function formatujCislo(poradi, format, zkratka) {
  switch (format) {
    case 'ZAK':
      return `ZAK-${zkratka}-${String(poradi).padStart(3, '0')}`
    case 'ROK':
      return `${new Date().getFullYear()}${String(poradi).padStart(4, '0')}`
    default:
      return String(poradi).padStart(3, '0')
  }
}

function Nastaveni() {
  const [nastaveni, setNastaveni] = useState({
    nazev_firmy: '',
    format_cislovani: '001',
    zkratka: '',
    vychozi_sazba: '',
  })
  const [ulozeno, setUlozeno] = useState(false)
  const [precislovavam, setPrecislovavam] = useState(false)
  const [precislovanoInfo, setPrecislovanoInfo] = useState('')

  useEffect(() => {
    nactiNastaveni()
  }, [])

  async function nactiNastaveni() {
    const { data } = await supabase.from('nastaveni').select('*').maybeSingle()
    if (data) setNastaveni(data)
  }

  async function ulozNastaveni() {
    const zaznam = {
      ...nastaveni,
      vychozi_sazba: nastaveni.vychozi_sazba !== '' ? Number(nastaveni.vychozi_sazba) : null,
    }
    if (nastaveni.id) {
      await supabase.from('nastaveni').update(zaznam).eq('id', nastaveni.id)
    } else {
      const { data } = await supabase.from('nastaveni').insert([zaznam]).select().single()
      if (data) setNastaveni(data)
    }
    setUlozeno(true)
    setTimeout(() => setUlozeno(false), 2000)
  }

  async function precislujZakazky() {
    if (!confirm('Přečíslovat všechny zakázky podle aktuálního formátu? Stávající čísla budou přepsána.')) return
    setPrecislovavam(true)
    setPrecislovanoInfo('')

    const { data: vsechny } = await supabase
      .from('zakazky')
      .select('id')
      .order('created_at', { ascending: true })

    if (!vsechny || vsechny.length === 0) {
      setPrecislovavam(false)
      setPrecislovanoInfo('Žádné zakázky k přečíslování.')
      return
    }

    const format = nastaveni.format_cislovani
    const zkratka = nastaveni.zkratka ?? ''

    for (let i = 0; i < vsechny.length; i++) {
      await supabase
        .from('zakazky')
        .update({ cislo: formatujCislo(i + 1, format, zkratka) })
        .eq('id', vsechny[i].id)
    }

    setPrecislovavam(false)
    setPrecislovanoInfo(`Hotovo — přečíslováno ${vsechny.length} zakázek.`)
    setTimeout(() => setPrecislovanoInfo(''), 4000)
  }

  function nahledCisla() {
    const z = nastaveni.zkratka || 'XX'
    const rok = new Date().getFullYear()
    switch (nastaveni.format_cislovani) {
      case 'ZAK': return `ZAK-${z}-001, ZAK-${z}-002, ZAK-${z}-003...`
      case 'ROK': return `${rok}0001, ${rok}0002, ${rok}0003...`
      default:    return '001, 002, 003...'
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Nastavení</h1>

      {/* Firma */}
      <div className="bg-white rounded-xl shadow p-6 mb-4">
        <h2 className="text-lg font-semibold mb-4">Firma</h2>
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Název firmy / jméno</label>
            <input
              value={nastaveni.nazev_firmy}
              onChange={e => setNastaveni({ ...nastaveni, nazev_firmy: e.target.value })}
              className="border rounded-lg p-2 w-full"
              placeholder="např. Jan Novák nebo Novák s.r.o."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Výchozí hodinová sazba (Kč)</label>
            <input
              type="number"
              value={nastaveni.vychozi_sazba}
              onChange={e => setNastaveni({ ...nastaveni, vychozi_sazba: e.target.value })}
              className="border rounded-lg p-2 w-full"
              placeholder="např. 800"
            />
            <p className="text-xs text-gray-400 mt-1">Předvyplní se při vytváření nové zakázky.</p>
          </div>
        </div>
      </div>

      {/* Číslování */}
      <div className="bg-white rounded-xl shadow p-6 mb-4">
        <h2 className="text-lg font-semibold mb-4">Číslování zakázek</h2>

        <div className="flex flex-col gap-3 mb-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="radio" name="format" value="001"
              checked={nastaveni.format_cislovani === '001'}
              onChange={e => setNastaveni({ ...nastaveni, format_cislovani: e.target.value })} />
            <span>Pořadové číslo <span className="text-gray-400 text-sm">(001, 002, 003...)</span></span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input type="radio" name="format" value="ZAK"
              checked={nastaveni.format_cislovani === 'ZAK'}
              onChange={e => setNastaveni({ ...nastaveni, format_cislovani: e.target.value })} />
            <span>Se zkratkou <span className="text-gray-400 text-sm">(ZAK-[zkratka]-001...)</span></span>
          </label>
          {nastaveni.format_cislovani === 'ZAK' && (
            <div className="ml-6">
              <input
                placeholder="Zkratka, max. 5 znaků (např. PN)"
                value={nastaveni.zkratka}
                onChange={e => setNastaveni({ ...nastaveni, zkratka: e.target.value.toUpperCase() })}
                className="border rounded-lg p-2 w-56"
                maxLength={5}
              />
            </div>
          )}

          <label className="flex items-center gap-3 cursor-pointer">
            <input type="radio" name="format" value="ROK"
              checked={nastaveni.format_cislovani === 'ROK'}
              onChange={e => setNastaveni({ ...nastaveni, format_cislovani: e.target.value })} />
            <span>S rokem <span className="text-gray-400 text-sm">({new Date().getFullYear()}0001, {new Date().getFullYear()}0002...)</span></span>
          </label>
        </div>

        <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
          Náhled: <span className="font-semibold text-blue-600">{nahledCisla()}</span>
        </div>
      </div>

      {/* Přečíslování */}
      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1">Přečíslovat zakázky</h2>
        <p className="text-sm text-gray-500 mb-4">
          Přeřadí pořadová čísla všech existujících zakázek (seřazených podle data vytvoření) podle aktuálně vybraného formátu výše.
          Stávající čísla budou přepsána.
        </p>
        <div className="flex items-center gap-4">
          <button
            onClick={precislujZakazky}
            disabled={precislovavam}
            className="bg-amber-500 text-white px-4 py-2 rounded-lg hover:bg-amber-600 disabled:opacity-50 font-medium text-sm"
          >
            {precislovavam ? 'Přečíslovávám...' : 'Přečíslovat zakázky'}
          </button>
          {precislovanoInfo && (
            <span className="text-sm text-green-600 font-medium">{precislovanoInfo}</span>
          )}
        </div>
      </div>

      <button
        onClick={ulozNastaveni}
        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 w-full font-semibold"
      >
        {ulozeno ? '✅ Uloženo!' : 'Uložit nastavení'}
      </button>
    </div>
  )
}

export default Nastaveni
