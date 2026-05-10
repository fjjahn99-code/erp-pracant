import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { supabase } from '../lib/supabase'

function Kalendar() {
  const navigate = useNavigate()
  const [zakazky, setZakazky] = useState([])
  const [udalosti, setUdalosti] = useState([])
  const [zobrazitFormular, setZobrazitFormular] = useState(false)
  const [vybranyDatum, setVybranyDatum] = useState('')
  const [nova, setNova] = useState({
    typ: 'zakazka',
    zakazka_id: '',
    datum: '',
    cas_od: '',
    cas_do: '',
    poznamka: '',
  })

  useEffect(() => {
    nactiZakazky()
    nactiUdalosti()
  }, [])

  async function nactiZakazky() {
    const { data } = await supabase.from('zakazky').select('id, cislo, nazev')
    if (data) setZakazky(data)
  }

  async function nactiUdalosti() {
    const { data } = await supabase
      .from('kalendar')
      .select('*, zakazky(cislo, nazev)')
    if (data) {
      const events = data.map(u => ({
        id: u.id,
        title: u.typ === 'zakazka' && u.zakazky
          ? `${u.zakazky.cislo} · ${u.zakazky.nazev}`
          : u.poznamka || 'Poznámka',
        date: u.datum,
        backgroundColor: u.typ === 'zakazka' ? '#2563eb' : '#f59e0b',
        borderColor: u.typ === 'zakazka' ? '#2563eb' : '#f59e0b',
        extendedProps: { ...u }
      }))
      setUdalosti(events)
    }
  }

  async function pridejUdalost() {
    const zaznam = {
      typ: nova.typ,
      zakazka_id: nova.zakazka_id || null,
      datum: nova.datum,
      cas_od: nova.cas_od || null,
      cas_do: nova.cas_do || null,
      poznamka: nova.poznamka || null,
    }
    const { error } = await supabase.from('kalendar').insert([zaznam])
    if (!error) {
      setZobrazitFormular(false)
      setNova({ typ: 'zakazka', zakazka_id: '', datum: '', cas_od: '', cas_do: '', poznamka: '' })
      nactiUdalosti()
    }
  }

  function handleDateClick(info) {
    setVybranyDatum(info.dateStr)
    setNova(prev => ({ ...prev, datum: info.dateStr }))
    setZobrazitFormular(true)
  }

  function handleEventClick(info) {
    const props = info.event.extendedProps
    if (props.typ === 'zakazka' && props.zakazka_id) {
      navigate(`/zakazky/${props.zakazka_id}`)
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Kalendář</h1>
        <button
          onClick={() => setZobrazitFormular(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          + Přidat
        </button>
      </div>

      {/* Formulář */}
      {zobrazitFormular && (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Nová událost</h2>

          {/* Přepínátko typ */}
          <div className="flex items-center gap-3 mb-4">
            <span className={nova.typ === 'zakazka' ? 'font-semibold text-blue-600' : 'text-gray-500'}>Zakázka</span>
            <div
              onClick={() => setNova({ ...nova, typ: nova.typ === 'zakazka' ? 'poznamka' : 'zakazka' })}
              className={`w-12 h-6 rounded-full cursor-pointer transition-colors ${nova.typ === 'poznamka' ? 'bg-yellow-400' : 'bg-blue-600'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full mt-0.5 transition-transform ${nova.typ === 'poznamka' ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </div>
            <span className={nova.typ === 'poznamka' ? 'font-semibold text-yellow-600' : 'text-gray-500'}>Poznámka</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {nova.typ === 'zakazka' && (
              <select value={nova.zakazka_id}
                onChange={e => setNova({ ...nova, zakazka_id: e.target.value })}
                className="border rounded-lg p-2 col-span-2">
                <option value="">-- Vyber zakázku --</option>
                {zakazky.map(z => (
                  <option key={z.id} value={z.id}>{z.cislo} · {z.nazev}</option>
                ))}
              </select>
            )}

            {nova.typ === 'poznamka' && (
              <input placeholder="Poznámka" value={nova.poznamka}
                onChange={e => setNova({ ...nova, poznamka: e.target.value })}
                className="border rounded-lg p-2 col-span-2" />
            )}

            <input type="date" value={nova.datum}
              onChange={e => setNova({ ...nova, datum: e.target.value })}
              className="border rounded-lg p-2 col-span-2" />

            <input type="time" placeholder="Čas od" value={nova.cas_od}
              onChange={e => setNova({ ...nova, cas_od: e.target.value })}
              className="border rounded-lg p-2" />

            <input type="time" placeholder="Čas do" value={nova.cas_do}
              onChange={e => setNova({ ...nova, cas_do: e.target.value })}
              className="border rounded-lg p-2" />
          </div>

          <div className="flex gap-3 mt-4">
            <button onClick={pridejUdalost}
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

      {/* Kalendář */}
      <div className="bg-white rounded-xl shadow p-4">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          locale="cs"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay'
          }}
          events={udalosti}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          height="auto"
        />
      </div>
    </div>
  )
}

export default Kalendar