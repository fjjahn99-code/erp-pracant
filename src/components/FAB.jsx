import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

function FAB() {
  const [otevreno, setOtevreno] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const ref = useRef(null)

  // Zavřít při kliknutí mimo
  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOtevreno(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  // Zavřít při změně stránky
  useEffect(() => { setOtevreno(false) }, [location.pathname])

  function akce(path, state) {
    setOtevreno(false)
    navigate(path, { state })
  }

  const path = location.pathname

  let polozky
  if (path === '/zakazky') {
    polozky = [
      { label: 'Nová zakázka', barva: 'bg-blue-600 text-white', akce: () => akce('/zakazky', { openForm: true }) },
    ]
  } else if (path === '/klienti') {
    polozky = [
      { label: 'Nový klient', barva: 'bg-blue-600 text-white', akce: () => akce('/klienti', { openForm: true }) },
    ]
  } else if (path === '/kalendar') {
    polozky = [
      { label: 'Nová zakázka',       barva: 'bg-blue-600 text-white',  akce: () => akce('/zakazky',  { openForm: true }) },
      { label: 'Existující zakázka', barva: 'bg-white text-gray-800',   akce: () => akce('/kalendar', { openForm: 'zakazka' }) },
      { label: 'Poznámka',           barva: 'bg-amber-400 text-white',  akce: () => akce('/kalendar', { openForm: 'poznamka' }) },
    ]
  } else {
    polozky = [
      { label: 'Nová zakázka', barva: 'bg-blue-600 text-white', akce: () => akce('/zakazky',  { openForm: true }) },
      { label: 'Nový klient',  barva: 'bg-white text-gray-800', akce: () => akce('/klienti',  { openForm: true }) },
    ]
  }

  return (
    <div
      ref={ref}
      className="fixed bottom-20 right-4 md:bottom-8 md:right-8 z-40 flex flex-col items-end gap-3"
    >
      {/* Položky menu */}
      <div className="flex flex-col items-end gap-2">
        {polozky.map((p, i) => (
          <button
            key={p.label}
            onClick={p.akce}
            style={{
              transitionDelay: otevreno ? `${i * 45}ms` : '0ms',
              transitionProperty: 'opacity, transform',
              transitionDuration: '180ms',
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
              opacity: otevreno ? 1 : 0,
              transform: otevreno ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.95)',
              pointerEvents: otevreno ? 'auto' : 'none',
            }}
            className={`flex items-center px-4 py-2 rounded-full shadow-lg text-sm font-medium whitespace-nowrap border border-black/5 hover:brightness-95 active:scale-95 ${p.barva}`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* FAB tlačítko */}
      <button
        onClick={() => setOtevreno(o => !o)}
        aria-label={otevreno ? 'Zavřít menu' : 'Přidat'}
        style={{ transitionProperty: 'transform, background-color', transitionDuration: '200ms' }}
        className={`w-14 h-14 rounded-full bg-blue-600 text-white shadow-xl flex items-center justify-center text-3xl font-light hover:bg-blue-700 active:scale-95 select-none ${otevreno ? 'rotate-45' : 'rotate-0'} transition-all`}
      >
        +
      </button>
    </div>
  )
}

export default FAB
