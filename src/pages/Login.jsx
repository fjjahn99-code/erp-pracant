import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function Login() {
  const [form, setForm] = useState({ email: '', heslo: '' })
  const [chyba, setChyba] = useState('')
  const [loading, setLoading] = useState(false)

  async function prihlasit(e) {
    e.preventDefault()
    setLoading(true)
    setChyba('')
    const { error } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.heslo,
    })
    if (error) setChyba('Nesprávný email nebo heslo.')
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow p-8 w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-2 text-center">⚙️ ERP Pracant</h1>
        <p className="text-gray-500 text-sm text-center mb-6">Přihlaste se ke svému účtu</p>

        <form onSubmit={prihlasit} className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            className="border rounded-lg p-3"
            required
          />
          <input
            type="password"
            placeholder="Heslo"
            value={form.heslo}
            onChange={e => setForm({ ...form, heslo: e.target.value })}
            className="border rounded-lg p-3"
            required
          />
          {chyba && <p className="text-red-500 text-sm">{chyba}</p>}
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
          >
            {loading ? 'Přihlašuji...' : 'Přihlásit se'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Nemáš účet?{' '}
          <Link to="/registrace" className="text-blue-600 hover:underline">
            Zaregistruj se
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login
