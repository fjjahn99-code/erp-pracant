import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function Register() {
  const [form, setForm] = useState({ email: '', heslo: '', heslo2: '' })
  const [chyba, setChyba] = useState('')
  const [uspech, setUspech] = useState(false)
  const [loading, setLoading] = useState(false)

  async function registrovat(e) {
    e.preventDefault()
    setChyba('')
    if (form.heslo !== form.heslo2) {
      setChyba('Hesla se neshodují.')
      return
    }
    if (form.heslo.length < 6) {
      setChyba('Heslo musí mít alespoň 6 znaků.')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.heslo,
    })
    if (error) setChyba(error.message)
    else setUspech(true)
    setLoading(false)
  }

  if (uspech) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow p-8 w-full max-w-sm text-center">
          <p className="text-4xl mb-4">✅</p>
          <h2 className="text-xl font-bold mb-2">Registrace proběhla!</h2>
          <p className="text-gray-500 text-sm mb-6">
            Na váš email jsme poslali potvrzovací odkaz. Po ověření se můžete přihlásit.
          </p>
          <Link to="/" className="text-blue-600 hover:underline text-sm">
            Zpět na přihlášení
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow p-8 w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-2 text-center">⚙️ ERP Pracant</h1>
        <p className="text-gray-500 text-sm text-center mb-6">Vytvořte si nový účet</p>

        <form onSubmit={registrovat} className="flex flex-col gap-4">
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
            placeholder="Heslo (min. 6 znaků)"
            value={form.heslo}
            onChange={e => setForm({ ...form, heslo: e.target.value })}
            className="border rounded-lg p-3"
            required
          />
          <input
            type="password"
            placeholder="Heslo znovu"
            value={form.heslo2}
            onChange={e => setForm({ ...form, heslo2: e.target.value })}
            className="border rounded-lg p-3"
            required
          />
          {chyba && <p className="text-red-500 text-sm">{chyba}</p>}
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
          >
            {loading ? 'Registruji...' : 'Zaregistrovat se'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Již máš účet?{' '}
          <Link to="/" className="text-blue-600 hover:underline">
            Přihlásit se
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register
