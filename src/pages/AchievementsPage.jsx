import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../store.jsx'
import { fmtDateTime, fmtDate, fullName, BRAND } from '../data.js'
import { Icon } from '../components/Icon.jsx'
import { buildAchievements, achievementCtx } from '../achievements.js'
import { achievementImage, certificateImage, downloadBlob, shareBlob, telegramUrl, copyText } from '../share.js'

const COLORS = ['#1864ea', '#5b9bff', '#8ab9ff', '#f5b301', '#ffffff', '#3d7bff']

function Confetti() {
  const bits = useMemo(() => Array.from({ length: 46 }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * 0.9, dur: 2 + Math.random() * 1.8, color: COLORS[i % COLORS.length],
    rot: Math.round(Math.random() * 360), size: 6 + Math.round(Math.random() * 7), round: i % 3 === 0,
  })), [])
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <i key={i} style={{ left: b.left + '%', width: b.size, height: b.round ? b.size : b.size * 1.6, background: b.color, animationDelay: b.delay + 's', animationDuration: b.dur + 's', transform: `rotate(${b.rot}deg)`, borderRadius: b.round ? '50%' : 2 }} />
      ))}
    </div>
  )
}

function ShareRow({ makeBlob, filename, title, text }) {
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const url = window.location.origin
  const run = async (fn) => { setBusy(true); setMsg(''); try { await fn() } catch { setMsg("Rasm yaratib bölmadi") } setBusy(false) }
  const share = () => run(async () => {
    const blob = await makeBlob()
    const r = await shareBlob(blob, filename, { title, text, url })
    if (r === 'unsupported') { downloadBlob(blob, filename); await copyText(`${text} ${url}`); setMsg('Rasm yüklandi, matn nusxalandi — istalgan joyda ulaşing') }
  })
  const save = () => run(async () => { downloadBlob(await makeBlob(), filename); setMsg('Rasm yüklandi ✓') })
  const copy = async () => setMsg((await copyText(`${text} ${url}`)) ? 'Matn nusxalandi ✓' : "Nusxalab bölmadi")
  return (
    <div className="share">
      <div className="share-btns">
        <button className="btn accent" disabled={busy} onClick={share}><Icon name="share" size={16} /> Ulaşiş</button>
        <a className="btn ghost" href={telegramUrl(text, url)} target="_blank" rel="noopener noreferrer"><Icon name="send" size={16} /> Telegram</a>
        <button className="btn ghost" disabled={busy} onClick={save}><Icon name="image" size={16} /> Rasm</button>
        <button className="btn ghost" onClick={copy}><Icon name="copy" size={16} /> Nusxa</button>
      </div>
      {msg && <small className={msg.includes('✓') || msg.includes('yüklandi') ? 'ok-text' : 'error'}>{msg}</small>}
    </div>
  )
}

function AchModal({ a, user, onClose }) {
  const left = a.goal - a.value
  const text = `Men ${BRAND} platformasida «${a.title}» yutuğini qölga kiritdim!`
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onClose])
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={'modal card ach-modal' + (a.done ? ' done' : '')} role="dialog" aria-label={a.title}>
        {a.done && <Confetti />}
        <button type="button" className="icon-btn close" onClick={onClose} aria-label="Yopiş"><Icon name="x" size={16} /></button>
        <div className={'ach-hero tier-' + a.tier + (a.done ? ' on' : '')}><Icon name={a.icon} size={56} strokeWidth={1.6} /></div>
        {a.done ? (
          <>
            <p className="cong">Tabriklaymiz!</p>
            <h2>{a.title}</h2>
            <p className="motto">{a.motto}</p>
            <p className="when"><Icon name="calendar" size={15} /> {a.at ? (a.unit === 'kun' ? fmtDate(a.at) : fmtDateTime(a.at)) : '—'} da erişildi</p>
            <ShareRow makeBlob={() => achievementImage({ a, name: fullName(user), dateText: a.at ? fmtDate(a.at) : '' })} filename={`${BRAND}-${a.id}.png`} title={a.title} text={text} />
          </>
        ) : (
          <>
            <p className="cong off">Hali erişilmagan</p>
            <h2>{a.title}</h2>
            <p className="muted">{a.desc}</p>
            <div className="bar"><i style={{ width: `${(a.value / a.goal) * 100}%` }} /></div>
            <p className="when">{a.value} / {a.goal} {a.unit}</p>
            <p className="motto">Yana {left} {a.unit} qoldi — siz buni uddalaysiz! Har bir qadam sizni maqsadga yaqinlaştiradi.</p>
          </>
        )}
      </div>
    </div>
  )
}

function CertModal({ cert, course, teacher, user, onClose }) {
  const [url, setUrl] = useState('')
  const info = { name: fullName(user), course: course.title, teacher: teacher ? fullName(teacher) : '', dateText: fmtDate(cert.at), id: cert.id }
  useEffect(() => {
    let alive = true, obj = ''
    certificateImage(info).then((b) => { if (alive && b) { obj = URL.createObjectURL(b); setUrl(obj) } })
    return () => { alive = false; if (obj) URL.revokeObjectURL(obj) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cert.id])
  const text = `Men ${BRAND} platformasida «${course.title}» kursini muvaffaqiyatli tamamladim!`
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal card wide cert-modal" role="dialog" aria-label="Sertifikat">
        <div className="modal-h"><h3>Sertifikat</h3><button type="button" className="icon-btn" onClick={onClose} aria-label="Yopiş"><Icon name="x" size={16} /></button></div>
        <div className="cert-prev">{url ? <img src={url} alt={`${course.title} sertifikati`} /> : <p className="muted">Tayyorlanmoqda…</p>}</div>
        <ShareRow makeBlob={() => certificateImage(info)} filename={`${BRAND}-sertifikat-${cert.id}.png`} title="Sertifikat" text={text} />
      </div>
    </div>
  )
}

export default function AchievementsPage() {
  const { user, orders, subs, progress, tasks, activity, usage, certs, reviews, courseById, teacherOf } = useApp()
  const [filter, setFilter] = useState('all')
  const [open, setOpen] = useState(null)
  const [cert, setCert] = useState(null)
  const ctx = achievementCtx(user.id, { orders, subs, progress, tasks, activity, usage, certs, reviews })
  const list = buildAchievements(ctx)
  const got = list.filter((a) => a.done).length
  const shown = list.filter((a) => filter === 'all' || (filter === 'done' ? a.done : !a.done))
  const opened = open && list.find((a) => a.id === open)
  const myCerts = ctx.certs.map((c) => ({ c, course: courseById(c.courseId) })).filter((x) => x.course)

  return (
    <div>
      <div className="ach-head">
        <div><h2>Yutuqlar</h2><p className="muted">{got} / {list.length} ta yutuq qölga kiritildi</p></div>
        <div className="tabs" style={{ margin: 0 }}>
          {[['all', 'Barçasi'], ['done', 'Erişilgan'], ['todo', 'Erişilmagan']].map(([k, n]) => (
            <button key={k} className={'filter' + (filter === k ? ' active' : '')} onClick={() => setFilter(k)}>{n}</button>))}
        </div>
      </div>
      <div className="bar big-bar"><i style={{ width: `${(got / list.length) * 100}%` }} /></div>

      <div className="ach-grid">
        {shown.map((a) => (
          <button key={a.id} className={'card ach tier-' + a.tier + (a.done ? ' on' : '')} onClick={() => setOpen(a.id)}>
            <span className="ach-i"><Icon name={a.icon} size={26} /></span>
            <b>{a.title}</b>
            <small className="muted">{a.desc}</small>
            {a.done
              ? <small className="when ok"><Icon name="check" size={13} /> {a.at ? fmtDate(a.at) : 'Erişilgan'}</small>
              : <><div className="bar"><i style={{ width: `${(a.value / a.goal) * 100}%` }} /></div><small className="muted">{a.value} / {a.goal} {a.unit}</small></>}
          </button>
        ))}
      </div>

      <h3 className="dash-h" style={{ marginTop: 32 }}>Sertifikatlar</h3>
      {myCerts.length ? (
        <div className="ach-grid">
          {myCerts.map(({ c, course }) => (
            <button key={c.id} className="card ach on cert-card" onClick={() => setCert({ c, course })}>
              <span className="ach-i"><Icon name="shield" size={26} /></span>
              <b>{course.title}</b>
              <small className="muted">Berilgan: {fmtDate(c.at)}</small>
              <small className="acc">Körış va yüklab olış</small>
            </button>
          ))}
        </div>
      ) : <div className="empty">Kursning barça darslarini körib çiqsangiz, sertifikat avtomatik beriladi.</div>}

      {opened && <AchModal a={opened} user={user} onClose={() => setOpen(null)} />}
      {cert && <CertModal cert={cert.c} course={cert.course} teacher={teacherOf(cert.course)} user={user} onClose={() => setCert(null)} />}
    </div>
  )
}
