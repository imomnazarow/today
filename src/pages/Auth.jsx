import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../store.jsx'
import { Icon } from '../components/Icon.jsx'

const ROLES = [['student', 'Öquvçi', 'graduation'], ['teacher', 'Öqituvçi', 'book'], ['admin', 'Admin', 'shield']]

function PasswordInput({ value, onChange, placeholder, autoComplete }) {
  const [show, setShow] = useState(false)
  return (
    <span className="pw">
      <input type={show ? 'text' : 'password'} value={value} onChange={onChange} placeholder={placeholder} autoComplete={autoComplete} />
      <button type="button" className="pw-eye" onClick={() => setShow(!show)} aria-label={show ? 'Parolni yaşirış' : 'Parolni körsatiş'} title={show ? 'Parolni yaşirış' : 'Parolni körsatiş'}>
        <Icon name={show ? 'eye-off' : 'eye'} size={18} />
      </button>
    </span>
  )
}

export default function Auth({ mode }) {
  const reg = mode === 'register'
  const { login, register } = useApp()
  const nav = useNavigate()
  const loc = useLocation()
  const [role, setRole] = useState('student')
  const [f, setF] = useState({ firstName: '', lastName: '', age: '', contact: '', password: '', experience: '' })
  const [err, setErr] = useState('')
  const [sent, setSent] = useState(null) // yuborilgan ariza (öqituvçi/admin)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    setErr('')
    const r = reg ? register({ ...f, role }) : login(f.contact, f.password, role)
    if (!r.ok) return setErr(r.error)
    if (r.pending) return setSent(r.role)
    const home = r.role === 'owner' || r.role === 'admin' ? '/admin' : r.role === 'teacher' ? '/ustoz' : '/panel'
    nav(r.role === 'student' && loc.state?.from ? loc.state.from : home, { replace: true })
  }

  if (sent) {
    return (
      <main className="container auth-wrap">
        <div className="card auth center">
          <div className="big-ok"><Icon name="check" size={32} strokeWidth={2.4} /></div>
          <h2>Arizangiz yuborildi</h2>
          <p className="muted">{sent === 'admin' ? 'Admin' : 'Öqituvçi'} hisobi platforma egasi{sent === 'teacher' ? ' yoki admin' : ''} tasdiqlagandan keyin faollaşadi. Şu vaqtgaça kira olmaysiz.</p>
          <Link to="/" className="btn solid block">Bosh sahifaga</Link>
        </div>
      </main>
    )
  }

  const who = role === 'student' ? 'öquvçi' : role === 'teacher' ? 'öqituvçi' : 'admin'
  return (
    <main className="container auth-wrap">
      <form className="card auth" onSubmit={submit}>
        <h2>{reg ? 'Röyxatdan ötiş' : 'Hisobga kiriş'}</h2>
        <div className="seg" role="tablist" aria-label="Hisob turi">
          {ROLES.map(([k, n, ic]) => (
            <button type="button" key={k} role="tab" aria-selected={role === k} className={role === k ? 'on' : ''} onClick={() => { setRole(k); setErr('') }}>
              <Icon name={ic} size={15} /> {n}
            </button>
          ))}
        </div>
        {reg && (
          <div className="row2">
            <label>Ism<input value={f.firstName} onChange={set('firstName')} placeholder="Aziz" /></label>
            <label>Familiya<input value={f.lastName} onChange={set('lastName')} placeholder="Karimov" /></label>
          </div>
        )}
        {reg && <label>Yoş<input type="number" value={f.age} onChange={set('age')} placeholder="20" /></label>}
        {reg && role === 'teacher' && <label>Tajriba<input value={f.experience} onChange={set('experience')} placeholder="Masalan: 5 yil, Python va Django" /></label>}
        <label>{reg ? 'Telefon raqam yoki email' : role === 'student' ? 'Telefon yoki email' : 'Telefon, email yoki login'}
          <input value={f.contact} onChange={set('contact')} placeholder={reg ? '+998901234567' : 'Telefon, email yoki login'} autoComplete="username" />
        </label>
        <label>Parol<PasswordInput value={f.password} onChange={set('password')} placeholder="Kamida 6 ta belgi" autoComplete={reg ? 'new-password' : 'current-password'} /></label>
        {reg && role !== 'student' && <div className="note"><Icon name="clock" size={16} /> {who[0].toUpperCase() + who.slice(1)} hisobi tasdiqlanişi kerak. Egasi{role === 'teacher' ? ' yoki admin' : ''} körib çiqqanga qadar kira olmaysiz.</div>}
        {err && <div className="error">{err}</div>}
        <button className="btn solid block" type="submit">{reg ? (role === 'student' ? 'Röyxatdan ötiş' : 'Ariza yuboriş') : 'Kiriş'}</button>
        <p className="muted center">
          {reg ? <>Hisobingiz bormi? <Link to="/kiris" state={loc.state} className="acc">Kiriş</Link></>
               : <>Hisobingiz yöqmi? <Link to="/royxat" state={loc.state} className="acc">Röyxatdan ötiş</Link></>}
        </p>
      </form>
    </main>
  )
}
