import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../store.jsx'
import { Icon } from './Icon.jsx'
import { LEVELS, LEVEL_HINT } from '../data.js'

export function Avatar({ p, size = 40 }) {
  const st = { width: size, height: size, fontSize: Math.round(size * 0.36) }
  return p?.avatar
    ? <img className="avatar" style={st} src={p.avatar} alt="" />
    : <span className="avatar" style={st}>{(p?.firstName?.[0] || '?') + (p?.lastName?.[0] || '')}</span>
}

export function Stars({ value = 0, n }) {
  const r = Math.round(value)
  return (
    <span className="stars" title={value ? value.toFixed(1) : 'Baho yöq'}>
      <span className="st">{[1, 2, 3, 4, 5].map((i) => <Icon key={i} name="star" size={14} fill="currentColor" strokeWidth={1.4} className={i <= r ? 'on' : 'off'} />)}</span>
      <b>{value ? value.toFixed(1) : '—'}</b>
      {n != null && <small>({n})</small>}
    </span>
  )
}

export function StarInput({ value, onChange }) {
  const [hover, setHover] = useState(0)
  return (
    <div className="star-input" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button type="button" key={i} aria-label={`${i} yulduz`} className={i <= (hover || value) ? 'on' : ''}
          onMouseEnter={() => setHover(i)} onClick={() => onChange(i)}><Icon name="star" size={28} fill="currentColor" strokeWidth={1.4} /></button>
      ))}
    </div>
  )
}

// Örin belgisi: 1–3 örin rangli, qolganlari oddiy
export function Rank({ i }) {
  return <span className={'rank r' + (i < 3 ? i + 1 : 0)}>{i + 1}</span>
}

export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={'modal card' + (wide ? ' wide' : '')} role="dialog" aria-label={title}>
        <div className="modal-h"><h3>{title}</h3><button type="button" className="icon-btn" onClick={onClose} aria-label="Yopiş"><Icon name="x" size={16} /></button></div>
        {children}
      </div>
    </div>
  )
}

// Foydalanuvçi nomi — tizimga kirganlar uçun profilga havola
export function PersonLink({ p, id, children }) {
  const { me, users, staff } = useApp()
  const person = p || users.find((u) => u.id === id) || staff.find((s) => s.id === id)
  if (!person) return <>{children || '—'}</>
  const label = children || `${person.firstName} ${person.lastName}`
  if (!me) return <>{label}</>
  return <Link className="plink" to={person.role === 'teacher' ? `/mentor/${person.id}` : `/u/${person.id}`}>{label}</Link>
}

// Kurs darajasi: 3 ta çiziq + nomi (Boşlanğiç / Örta / Yuqori)
export function LevelBars({ level }) {
  const n = Math.max(1, LEVELS.indexOf(level) + 1)
  return (
    <span className="level" title={LEVEL_HINT[level] || level}>
      <span className="lv-bars">{[1, 2, 3].map((i) => <i key={i} className={i <= n ? 'on' : ''} />)}</span>
      <b>{level}</b>
    </span>
  )
}
