import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../store.jsx'

export default function Auth({ mode }) {
  const reg = mode === 'register'
  const { login, register } = useApp()
  const nav = useNavigate()
  const loc = useLocation()
  const [f, setF] = useState({ firstName: '', lastName: '', age: '', contact: '', password: '' })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const r = reg ? register(f) : login(f.contact, f.password)
    if (!r.ok) return setErr(r.error)
    const home = r.role === 'owner' || r.role === 'admin' ? '/admin' : r.role === 'teacher' ? '/ustoz' : '/panel'
    nav(r.role === 'student' && loc.state?.from ? loc.state.from : home, { replace: true })
  }

  return (
    <main className="container auth-wrap">
      <form className="card auth" onSubmit={submit}>
        <h2>{reg ? 'Röyxatdan ötiş' : 'Hisobga kiriş'}</h2>
        {reg && (
          <div className="row2">
            <label>Ism<input value={f.firstName} onChange={set('firstName')} placeholder="Aziz" /></label>
            <label>Familiya<input value={f.lastName} onChange={set('lastName')} placeholder="Karimov" /></label>
          </div>
        )}
        {reg && <label>Yoş<input type="number" value={f.age} onChange={set('age')} placeholder="20" /></label>}
        <label>{reg ? 'Telefon raqam yoki email' : 'Telefon, email yoki hodim logini'}
          <input value={f.contact} onChange={set('contact')} placeholder={reg ? '+998901234567' : 'Telefon, email yoki login'} autoComplete="username" />
        </label>
        <label>Parol<input type="password" value={f.password} onChange={set('password')} placeholder="Kamida 6 ta belgi" autoComplete={reg ? 'new-password' : 'current-password'} /></label>
        {err && <div className="error">{err}</div>}
        <button className="btn solid block" type="submit">{reg ? 'Röyxatdan ötiş' : 'Kiriş'}</button>
        <p className="muted center">
          {reg ? <>Hisobingiz bormi? <Link to="/kiris" state={loc.state} className="acc">Kiriş</Link></>
               : <>Hisobingiz yöqmi? <Link to="/royxat" state={loc.state} className="acc">Röyxatdan ötiş</Link></>}
        </p>
      </form>
    </main>
  )
}
