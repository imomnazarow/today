import { useState } from 'react'
import { CATEGORIES, LEVELS, isActive } from '../data.js'
import { useApp } from '../store.jsx'
import { Modal } from './ui.jsx'

const lines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean)

export function CourseModal({ course, onClose }) {
  const { saveCourse, staff } = useApp()
  const teachers = staff.filter((s) => s.role === 'teacher' && isActive(s))
  const [f, setF] = useState(() => course ? {
    ...course, learn: (course.learn || []).join('\n'), requirements: (course.requirements || []).join('\n'), audience: (course.audience || []).join('\n'),
    lessonsText: course.lessons.map((l) => `${l.title} | ${l.duration} | ${l.video}`).join('\n'),
  } : { title: '', category: CATEGORIES[1], badge: '', teacherId: teachers[0]?.id || '', level: LEVELS[0], months: 3, price: 500000, desc: '', about: '', learn: '', requirements: '', audience: '', lessonsText: '' })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const save = () => {
    const lessons = lines(f.lessonsText).map((l) => { const [title, duration, video] = l.split('|').map((x) => x.trim()); return { title, duration: duration || '00:00', video } })
    if (!f.title.trim()) return setErr('Kurs nomini kiriting')
    if (!f.teacherId) return setErr('Öqituvçini tanlang (avval öqituvçi qöşing)')
    if (!(Number(f.price) > 0) || !(Number(f.months) > 0)) return setErr('Narx va davomiylik 0 dan katta bölişi kerak')
    if (!lessons.length || lessons.some((l) => !l.title || !l.video)) return setErr('Har bir dars "Sarlavha | 12:30 | YouTube link" körinişida bölişi kerak')
    const { lessonsText, ...rest } = f
    const r = saveCourse({ ...rest, title: f.title.trim(), price: Number(f.price), months: Number(f.months),
      learn: lines(f.learn), requirements: lines(f.requirements), audience: lines(f.audience), lessons, id: course?.id || 'c' + Date.now().toString(36) })
    r.ok ? onClose() : setErr(r.error)
  }
  return (
    <Modal wide title={course ? 'Kursni tahrirlaş' : 'Yangi kurs'} onClose={onClose}>
      <label>Kurs nomi<input value={f.title} onChange={set('title')} /></label>
      <div className="row3">
        <label>Yönaliş<select value={f.category} onChange={set('category')}>{CATEGORIES.slice(1).map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Daraja<select value={f.level} onChange={set('level')}>{LEVELS.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Belgi (ixtiyoriy)<input value={f.badge} onChange={set('badge')} placeholder="YANGI" /></label>
      </div>
      <div className="row3">
        <label>Narx (UZS)<input type="number" value={f.price} onChange={set('price')} /></label>
        <label>Davomiyligi (oy)<input type="number" value={f.months} onChange={set('months')} /></label>
        <label>Öqituvçi<select value={f.teacherId} onChange={set('teacherId')}>{teachers.map((t) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}</select></label>
      </div>
      <label>Qisqa tavsif (kartada körinadi)<input value={f.desc} onChange={set('desc')} /></label>
      <label>Kurs haqida (batafsil)<textarea rows={4} value={f.about} onChange={set('about')} /></label>
      <label>Nimalarni örganadi (har qatorda bittadan)<textarea rows={3} value={f.learn} onChange={set('learn')} /></label>
      <div className="row2">
        <label>Talablar (har qatorda bittadan)<textarea rows={3} value={f.requirements} onChange={set('requirements')} /></label>
        <label>Kim uçun (har qatorda bittadan)<textarea rows={3} value={f.audience} onChange={set('audience')} /></label>
      </div>
      <label>Darslar (har qatorda: Sarlavha | davomiylik | YouTube link)
        <textarea rows={5} value={f.lessonsText} onChange={set('lessonsText')} placeholder="Kiriş dars | 12:30 | https://youtu.be/xxxxxxxxxxx" /></label>
      {err && <div className="error">{err}</div>}
      <button className="btn accent block" onClick={save}>Saqlaş</button>
    </Modal>
  )
}

export function PromoModal({ promo, onClose }) {
  const { savePromo, courses } = useApp()
  const isNew = !promo
  const [f, setF] = useState(() => promo ? { ...promo, expires: promo.expiresAt ? new Date(promo.expiresAt).toISOString().slice(0, 10) : '' }
    : { code: '', type: 'percent', value: 10, maxUses: 0, onePerUser: false, expires: '', courseId: '', active: true })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const save = () => {
    const code = f.code.trim().toUpperCase(), value = Number(f.value), maxUses = Number(f.maxUses)
    if (!/^[A-Z0-9_-]{3,20}$/.test(code)) return setErr('Kod 3–20 ta lotin harf, raqam, - yoki _ dan iborat bölişi kerak')
    if (!(value > 0) || (f.type === 'percent' && value > 100)) return setErr(f.type === 'percent' ? 'Foiz 1 dan 100 gaça bölişi kerak' : "Summa 0 dan katta bölişi kerak")
    if (maxUses < 0 || Number.isNaN(maxUses)) return setErr("Limit 0 (cheksiz) yoki musbat son bölişi kerak")
    const { expires, ...rest } = f
    const r = savePromo({ ...rest, code, value, maxUses, expiresAt: expires ? new Date(expires + 'T23:59:59').getTime() : null }, isNew)
    r.ok ? onClose() : setErr(r.error)
  }
  return (
    <Modal title={isNew ? 'Yangi promokod' : 'Promokodni tahrirlaş'} onClose={onClose}>
      <label>Kod<input value={f.code} onChange={set('code')} disabled={!isNew} placeholder="YANGIYIL25" style={{ textTransform: 'uppercase' }} /></label>
      <div className="row2">
        <label>Turi<select value={f.type} onChange={set('type')}><option value="percent">Foiz (%)</option><option value="fixed">Qat'iy summa (UZS)</option></select></label>
        <label>{f.type === 'percent' ? 'Çegirma foizi' : 'Çegirma summasi'}<input type="number" value={f.value} onChange={set('value')} /></label>
      </div>
      <div className="row2">
        <label>Necha marta ishlatilişi mümkin (0 = cheksiz)<input type="number" min="0" value={f.maxUses} onChange={set('maxUses')} /></label>
        <label>Amal qilış muddati (ixtiyoriy)<input type="date" value={f.expires} onChange={set('expires')} /></label>
      </div>
      <label>Qaysi kurs uçun<select value={f.courseId} onChange={set('courseId')}><option value="">Barça kurslar</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
      <label className="check"><input type="checkbox" checked={f.onePerUser} onChange={set('onePerUser')} /> Har bir foydalanuvçi faqat 1 marta ishlata oladi</label>
      <label className="check"><input type="checkbox" checked={f.active} onChange={set('active')} /> Faol</label>
      {err && <div className="error">{err}</div>}
      <button className="btn accent block" onClick={save}>Saqlaş</button>
    </Modal>
  )
}

export function StaffModal({ onClose }) {
  const { addStaff, isOwner } = useApp()
  const [f, setF] = useState({ role: 'teacher', firstName: '', lastName: '', login: '', password: '', experience: '', bio: '' })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const save = () => { const r = addStaff(f); r.ok ? onClose() : setErr(r.error) }
  return (
    <Modal title={isOwner ? 'Yangi hodim' : 'Yangi öqituvçi'} onClose={onClose}>
      {isOwner && <label>Lavozim<select value={f.role} onChange={set('role')}><option value="teacher">Öqituvçi</option><option value="admin">Admin</option></select></label>}
      <div className="row2">
        <label>Ism<input value={f.firstName} onChange={set('firstName')} /></label>
        <label>Familiya<input value={f.lastName} onChange={set('lastName')} /></label>
      </div>
      <div className="row2">
        <label>Login<input value={f.login} onChange={set('login')} autoComplete="off" /></label>
        <label>Parol<input value={f.password} onChange={set('password')} autoComplete="off" /></label>
      </div>
      {f.role === 'teacher' && (
        <>
          <label>Tajriba<input value={f.experience} onChange={set('experience')} placeholder="Masalan: 5 yil" /></label>
          <label>Öqituvçi haqida<textarea rows={3} value={f.bio} onChange={set('bio')} /></label>
        </>
      )}
      {err && <div className="error">{err}</div>}
      <button className="btn accent block" onClick={save}>Qöşiş</button>
    </Modal>
  )
}
