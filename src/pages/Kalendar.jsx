import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import csLocale from '@fullcalendar/core/locales/cs'
import { supabase } from '../lib/supabase'

const isMobile = () => window.innerWidth < 768

function Kalendar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [zakazky, setZakazky] = useState([])
  const [udalosti, setUdalosti] = useState([])
  const [zobrazitFormular, setZobrazitFormular] = useState(false)
  const [nova, setNova] = useState({
    typ: 'zakazka',
    zakazka_id: '',
    datum: '',
    cas_od: '',
    cas_do: '',
    poznamka: '',
  })

  // Responsive initial view
  const [initialView] = useState(() =>
    isMobile() ? 'timeGridDay' : 'dayGridMonth'
  )

  const headerToolbar = isMobile()
    ? { left: 'prev,next', center: 'title', right: 'timeGridDay,dayGridMonth' }
    : { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }

  useEffect(() => {
    nactiZakazky()
    nactiUdalosti()
  }, [])

  useEffect(() => {
    const openForm = location.state?.openForm
    if (openForm) {
      const typ = openForm === 'poznamka' ? 'poznamka' : 'zakazka'
      setNova(prev => ({ ...prev, typ }))
      setZobrazitFormular(true)
      navigate(location.pathname, { replace: true, state: {} })
    }
  }, [location.state])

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
        borderColor: 'transparent',
        textColor: '#ffffff',
        extendedProps: { ...u },
      }))
      setUdalosti(events)
    }
  }

  async function pridejUdalost() {
    if (!nova.datum) return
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
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Kalendář</h1>
        <button
          onClick={() => setZobrazitFormular(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium"
        >
          + Přidat
        </button>
      </div>

      {/* Formulář nové události */}
      {zobrazitFormular && (
        <div className="bg-white rounded-xl shadow p-5 mb-5">
          <h2 className="text-base font-semibold mb-4">Nová událost</h2>

          {/* Přepínač typ */}
          <div className="flex items-center gap-3 mb-4">
            <span className={`text-sm ${nova.typ === 'zakazka' ? 'font-semibold text-blue-600' : 'text-gray-400'}`}>Zakázka</span>
            <div
              onClick={() => setNova({ ...nova, typ: nova.typ === 'zakazka' ? 'poznamka' : 'zakazka' })}
              className={`w-11 h-6 rounded-full cursor-pointer transition-colors flex-shrink-0 ${nova.typ === 'poznamka' ? 'bg-amber-400' : 'bg-blue-600'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full mt-0.5 transition-transform shadow-sm ${nova.typ === 'poznamka' ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
            <span className={`text-sm ${nova.typ === 'poznamka' ? 'font-semibold text-amber-600' : 'text-gray-400'}`}>Poznámka</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {nova.typ === 'zakazka' && (
              <select
                value={nova.zakazka_id}
                onChange={e => setNova({ ...nova, zakazka_id: e.target.value })}
                className="border rounded-lg p-2 col-span-full text-sm"
              >
                <option value="">-- Vyber zakázku --</option>
                {zakazky.map(z => (
                  <option key={z.id} value={z.id}>{z.cislo} · {z.nazev}</option>
                ))}
              </select>
            )}

            {nova.typ === 'poznamka' && (
              <input
                placeholder="Text poznámky"
                value={nova.poznamka}
                onChange={e => setNova({ ...nova, poznamka: e.target.value })}
                className="border rounded-lg p-2 col-span-full text-sm"
              />
            )}

            <input
              type="date"
              value={nova.datum}
              onChange={e => setNova({ ...nova, datum: e.target.value })}
              className="border rounded-lg p-2 col-span-full text-sm"
            />

            <input
              type="time"
              placeholder="Čas od"
              value={nova.cas_od}
              onChange={e => setNova({ ...nova, cas_od: e.target.value })}
              className="border rounded-lg p-2 text-sm"
            />

            <input
              type="time"
              placeholder="Čas do"
              value={nova.cas_do}
              onChange={e => setNova({ ...nova, cas_do: e.target.value })}
              className="border rounded-lg p-2 text-sm"
            />
          </div>

          <div className="flex gap-3 mt-4">
            <button
              onClick={pridejUdalost}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium"
            >
              Uložit
            </button>
            <button
              onClick={() => setZobrazitFormular(false)}
              className="bg-gray-100 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-200 text-sm"
            >
              Zrušit
            </button>
          </div>
        </div>
      )}

      {/* Kalendář */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-4">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView={initialView}
            locale={csLocale}
            headerToolbar={headerToolbar}
            buttonText={{
              today: 'Dnes',
              month: 'Měsíc',
              week: 'Týden',
              day: 'Den',
            }}
            events={udalosti}
            dateClick={handleDateClick}
            eventClick={handleEventClick}
            height="auto"
            expandRows={true}
            dayMaxEvents={3}
            slotMinTime="06:00:00"
            slotMaxTime="22:00:00"
            nowIndicator={true}
            allDayText="Celý den"
            moreLinkText={n => `+${n} další`}
            noEventsText="Žádné události"
          />
        </div>
      </div>
    </div>
  )
}

export default Kalendar
