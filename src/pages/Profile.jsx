import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { fmtDur } from '../data.js'
import { ROLE_LABEL } from '../data.js'
import { useApp } from '../store.jsx'
import { Avatar, Stars } from '../components/ui.jsx'
import { Icon } from '../components/Icon.jsx'

function readAvatar(file, cb) {
  const fr = new FileReader()
  fr.onload = () => {
    const img = new Image()
    img.onload = () => {
      const s = 256, cv = document.createElement('canvas')
      cv.width = cv.height = s
      const m = Math.min(img.width, img.height)
      cv.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, s, s)
      cb(cv.toDataURL('image/jpeg', 0.82))
    }
    img.src = fr.result
  }
  fr.readAsDataURL(file)
}

export default function Profile() {
  const { me, user, role, isTeacher, isManager, staffer, updateProfile, changePassword, userScore, usageSeconds, streakOf, leaderboard, myOrders, courses, teacherRating, theme, setTheme } = useApp()
  const [f, setF] = useState(() => ({ firstName: me?.firstName || '', lastName: me?.lastName || '', age: me?.age || '', bio: me?.bio || '', experience: me?.experience || '' }))
  const [msg, setMsg] = useState('')
  const [pw, setPw] = useState({ old: '', next: '' })
  const [pwMsg, setPwMsg] = useState('')
  if (!me) return <Navigate to="/kiris" state={{ from: '/profil' }} replace />

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const save = (e) => {
    e.preventDefault()
    if (!f.firstName.trim() || !f.lastName.trim()) return setMsg('Ism va familiya bölişi kerak')
    if (user && (Number(f.age) < 7 || Number(f.age) > 99)) return setMsg("Yoşni töğri kiriting")
    updateProfile({ firstName: f.firstName.trim(), lastName: f.lastName.trim(), bio: f.bio.slice(0, 300), ...(user ? { age: Number(f.age) } : isTeacher ? { experience: f.experience } : {}) })
    setMsg('Saqlandi ✓')
  }
  const pick = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 8 * 1024 * 1024) return setMsg('Rasm fayli tanlang (8 MB gaça)')
    readAvatar(file, (url) => { updateProfile({ avatar: url }); setMsg('Rasm yangilandi ✓') })
  }
  const changePw = (e) => {
    e.preventDefault()
    const r = changePassword(pw.old, pw.next)
    setPwMsg(r.ok ? 'Parol özgartirildi ✓' : r.error)
    if (r.ok) setPw({ old: '', next: '' })
  }
  const rank = user ? leaderboard(null).findIndex((x) => x.user.id === user.id) + 1 : 0
  const taught = isTeacher ? courses.filter((c) => c.teacherId === staffer.id) : []
  const tr = isTeacher ? teacherRating(me.id) : null

  return (
    <main className={user ? '' : 'container profile'}>
      <div className="profile-grid">
        <div className="card center prof-card">
          <Avatar p={me} size={120} />
          <h2>{me.firstName} {me.lastName}</h2>
          <span className="tag">{ROLE_LABEL[role]}</span>
          <small className="muted">{isManager || isTeacher ? `ID: ${me.id} • login: ${me.login}` : `ID: ${me.id} • ${me.contact}`}</small>
          <label className="btn ghost file-btn">Rasm yuklaş<input type="file" accept="image/*" hidden onChange={pick} /></label>
          {me.avatar && <button className="link-btn" onClick={() => updateProfile({ avatar: '' })}>Rasmni öçiriş</button>}
          {user && (
            <>
            <div className="p-stats">
              <div><b>{userScore(user.id)}</b><small>Jami ball</small></div>
              <Link to="/panel/reyting#men" className="stat-link" title="Reytingdagi örnimni körış"><b>{rank ? `#${rank}` : '—'}</b><small>Reytingda</small></Link>
              <Link to="/panel" className="stat-link"><b className="fl"><Icon name="flame" size={16} className="gold" />{streakOf(user.id).current}</b><small>Kun seriya</small></Link>
            </div>
            <small className="muted">Bugun platformada: {fmtDur(usageSeconds(user.id, 'today'))}</small>
            </>
          )}
          {tr && tr.n > 0 && <Stars value={tr.avg} n={tr.n} />}
        </div>

        <div>
          <form className="card" onSubmit={save}>
            <h3>Ma'lumotlarim</h3>
            <div className="row2">
              <label>Ism<input value={f.firstName} onChange={set('firstName')} /></label>
              <label>Familiya<input value={f.lastName} onChange={set('lastName')} /></label>
            </div>
            {user && <label>Yoş<input type="number" value={f.age} onChange={set('age')} /></label>}
            {isTeacher && <label>Tajriba<input value={f.experience} onChange={set('experience')} placeholder="Masalan: 5 yil" /></label>}
            <label>Bio (özim haqimda)<textarea rows={4} maxLength={300} value={f.bio} onChange={set('bio')} placeholder="Özingiz haqingizda qisqaça yozing" /></label>
            <div className="form-actions">
              <span className="muted counter">{f.bio.length}/300</span>
              <button className="btn solid sm" type="submit">Saqlaş</button>
            </div>
            {msg && <div className={msg.includes('✓') ? 'ok-text' : 'error'}>{msg}</div>}
          </form>

          <div className="card" style={{ marginTop: 20 }}>
            <h3>Sozlamalar</h3>
            <label>Körinişi
              <select value={theme} onChange={(e) => setTheme(e.target.value)}><option value="dark">Qora rejim</option><option value="light">Oq rejim</option></select>
            </label>
          </div>

          <form className="card" onSubmit={changePw} style={{ marginTop: 20 }}>
            <h3>Parolni özgartiriş</h3>
            <div className="row2">
              <label>Joriy parol<input type="password" value={pw.old} onChange={(e) => setPw({ ...pw, old: e.target.value })} /></label>
              <label>Yangi parol<input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></label>
            </div>
            {pwMsg && <div className={pwMsg.includes('✓') ? 'ok-text' : 'error'}>{pwMsg}</div>}
            <button className="btn ghost" type="submit">Özgartiriş</button>
          </form>

          {isTeacher && (
            <div className="card" style={{ marginTop: 20 }}>
              <h3>Mening kurslarim</h3>
              {taught.length ? taught.map((c) => <p key={c.id}><Link to={`/kurs/${c.id}`} className="acc">{c.title}</Link></p>) : <p className="muted">Sizga hali kurs biriktirilmagan.</p>}
              <Link to="/ustoz" className="btn solid" style={{ marginTop: 12 }}>Öquvçilar va vazifalar →</Link>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
