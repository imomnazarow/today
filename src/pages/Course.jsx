import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { money, fmtDate, ytId, categoryIcon, LEVEL_HINT } from '../data.js'
import { putFile, fmtSize, MAX_FILES, MAX_SIZE } from '../files.js'
import FileList from '../components/FileList.jsx'
import { useApp } from '../store.jsx'
import { Avatar, Stars, StarInput, Modal, PersonLink } from '../components/ui.jsx'
import { Icon } from '../components/Icon.jsx'

function validExp(v) {
  const m = /^(\d{2})\/(\d{2})$/.exec(v)
  if (!m) return false
  const mm = +m[1], yy = +m[2]
  const now = new Date(), cy = now.getFullYear() % 100, cm = now.getMonth() + 1
  if (mm < 1 || mm > 12) return false
  return (yy > cy || (yy === cy && mm >= cm)) && yy <= cy + 20
}

function Checkout({ c, onClose }) {
  const { buy, checkPromo } = useApp()
  const [code, setCode] = useState('')
  const [promo, setPromo] = useState(null)
  const [msg, setMsg] = useState('')
  const [card, setCard] = useState('')
  const [exp, setExp] = useState('')
  const [cvc, setCvc] = useState('')
  const [err, setErr] = useState('')
  const [done, setDone] = useState(false)
  const total = promo ? promo.total : c.price

  const apply = () => {
    const r = checkPromo(code, c.id)
    setPromo(r.ok ? r : null)
    setMsg(r.ok ? `Promokod qöllandi: −${money(r.discount)}` : r.error)
  }
  const onExp = (e) => {
    let d = e.target.value.replace(/\D/g, '').slice(0, 4)
    if (d.length >= 1 && +d[0] > 1) d = '0' + d // 5 -> 05
    if (d.length >= 2 && (+d.slice(0, 2) > 12 || +d.slice(0, 2) === 0)) return // oy 01–12 bölişi kerak
    setExp(d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d)
  }
  const pay = (e) => {
    e.preventDefault()
    if (card.replace(/\s/g, '').length !== 16) return setErr('Karta raqami 16 ta raqamdan iborat bölişi kerak')
    if (!validExp(exp)) return setErr("Karta muddati notöğri yoki tugagan (format: OO/YY, oy 01–12)")
    if (cvc.length !== 3) return setErr('CVC 3 ta raqam bölişi kerak')
    const r = buy(c.id, promo?.promo.code)
    if (!r.ok) return setErr(r.error)
    setDone(true)
  }

  return (
    <Modal title={done ? 'Tölov muvaffaqiyatli' : 'Kursni sotib olış'} onClose={onClose}>
      {done ? (
        <div className="center">
          <div className="big-ok">✓</div>
          <p className="muted">«{c.title}» kursi 1 yilga ocildi.</p>
          <button className="btn solid block" onClick={onClose}>Darslarni körişni boşlaş</button>
        </div>
      ) : (
        <form onSubmit={pay}>
          <p className="muted">{c.title}</p>
          <div className="promo-row">
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Promokod" />
            <button type="button" className="btn ghost" onClick={apply}>Qöllaş</button>
          </div>
          {msg && <div className={promo ? 'ok-text' : 'error'}>{msg}</div>}
          <label>Karta raqami
            <input value={card} inputMode="numeric" placeholder="8600 0000 0000 0000"
              onChange={(e) => setCard(e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim())} />
          </label>
          <div className="row2">
            <label>Amal qilış muddati<input value={exp} placeholder="OO/YY" inputMode="numeric" onChange={onExp} /></label>
            <label>CVC<input value={cvc} placeholder="123" inputMode="numeric" onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 3))} /></label>
          </div>
          <div className="sum">
            {promo && <div><span>Asl narx</span><s>{money(c.price)}</s></div>}
            {promo && <div><span>Çegirma</span><b>−{money(promo.discount)}</b></div>}
            <div><span>Dostup muddati</span><b>1 yil</b></div>
            <div className="total"><span>Jami</span><b>{money(total)}</b></div>
          </div>
          {err && <div className="error">{err}</div>}
          <button className="btn accent block" type="submit">{money(total)} tölaş</button>
        </form>
      )}
    </Modal>
  )
}

function TaskItem({ t, access }) {
  const { subs, user, submitTask, isStaff } = useApp()
  const mine = user ? subs.find((s) => s.taskId === t.id && s.userId === user.id) : null
  const [text, setText] = useState(mine?.text || '')
  const [link, setLink] = useState(mine?.link || '')
  const [kept, setKept] = useState(mine?.files || [])
  const [added, setAdded] = useState([])
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const graded = mine && mine.score != null

  const pick = (e) => {
    const list = [...e.target.files]
    e.target.value = ''
    const room = MAX_FILES - kept.length - added.length
    if (list.length > room) return setMsg(`Köpi bilan ${MAX_FILES} ta fayl biriktirişingiz mümkin`)
    const big = list.find((f) => f.size > MAX_SIZE)
    if (big) return setMsg(`«${big.name}» hajmi ${fmtSize(MAX_SIZE)} dan katta`)
    setMsg(''); setAdded([...added, ...list])
  }
  const send = async () => {
    if (!text.trim() && !link.trim() && !kept.length && !added.length) return setMsg('Javob, link yoki fayl kiriting')
    setBusy(true)
    try {
      const metas = []
      for (const f of added) metas.push({ id: await putFile(f), name: f.name, size: f.size, type: f.type })
      const r = submitTask(t.id, text, link, [...kept, ...metas])
      if (r.ok) { setKept([...kept, ...metas]); setAdded([]) }
      setMsg(r.ok ? 'Yuborildi ✓' : r.error)
    } catch { setMsg("Faylni saqlab bölmadi. Brauzer xotirasi tölgan bölişi mümkin.") }
    setBusy(false)
  }

  return (
    <div className="card task">
      <div className="task-h">
        <h4>{t.title}</h4>
        <span className="tag">{t.maxScore} ball</span>
      </div>
      <p className="muted pre">{t.desc}</p>
      {!access && <div className="note"><Icon name="lock" size={16} /> Vazifalarni bajarış uçun kursni sotib oling.</div>}
      {isStaff && <Link to="/ustoz" className="acc">Topşiriqlarni tekşiriş →</Link>}
      {access && user && (
        graded ? (
          <div className="graded">
            <b className="ok-text">Ball: {mine.score}/{t.maxScore}</b>
            {mine.comment && <p className="muted">Izoh: {mine.comment}</p>}
            <FileList files={mine.files} />
            <small className="muted">Tekşirgan: {mine.gradedBy}</small>
          </div>
        ) : (
          <>
            {mine && <div className="note"><Icon name="clock" size={16} /> Tekşirilmoqda. Xohlasangiz javobni özgartirib qayta yuborişingiz mümkin.</div>}
            <label>Javobingiz<textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} /></label>
            <label>Link (GitHub, Figma, Drive…)<input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" /></label>
            <div className="attach">
              <label className="btn ghost sm file-btn"><Icon name="paperclip" size={15} /> Fayl biriktiriş<input type="file" multiple hidden onChange={pick} /></label>
              <small className="muted">köpi bilan {MAX_FILES} ta, har biri {fmtSize(MAX_SIZE)} gaça</small>
            </div>
            <ul className="flist">
              {kept.map((f) => <li key={f.id}><Icon name="file" size={16} /><span>{f.name}</span><small className="muted">{fmtSize(f.size)}</small><button type="button" className="x-btn" aria-label="Öçiriş" onClick={() => setKept(kept.filter((k) => k.id !== f.id))}><Icon name="x" size={14} /></button></li>)}
              {added.map((f, i) => <li key={i}><Icon name="file" size={16} /><span>{f.name}</span><small className="muted">{fmtSize(f.size)}</small><button type="button" className="x-btn" aria-label="Öçiriş" onClick={() => setAdded(added.filter((_, k) => k !== i))}><Icon name="x" size={14} /></button></li>)}
            </ul>
            {msg && <div className={msg.includes('✓') ? 'ok-text' : 'error'}>{msg}</div>}
            <button className="btn solid" disabled={busy} onClick={send}>{busy ? 'Yuborilmoqda…' : mine ? 'Qayta yuboriş' : 'Yuboriş'}</button>
          </>
        )
      )}
    </div>
  )
}

function Reviews({ c, canReview }) {
  const { reviews, users, user, rateCourse, courseRating } = useApp()
  const list = reviews.filter((r) => r.courseId === c.id).sort((a, b) => b.at - a.at)
  const mine = list.find((r) => r.userId === user?.id)
  const [stars, setStars] = useState(mine?.stars || 0)
  const [text, setText] = useState(mine?.text || '')
  const [msg, setMsg] = useState('')
  const r = courseRating(c.id)
  const send = () => { const x = rateCourse(c.id, stars, text); setMsg(x.ok ? 'Rahmat! Bahoyingiz saqlandi ✓' : x.error) }
  return (
    <div className="card">
      <div className="rev-sum"><span className="big-num">{r.avg ? r.avg.toFixed(1) : '—'}</span><Stars value={r.avg} n={r.n} /></div>
      {canReview && (
        <div className="rev-form">
          <h4>{mine ? 'Bahoyingizni özgartiriş' : 'Kursni baholang'}</h4>
          <StarInput value={stars} onChange={setStars} />
          <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Fikringiz (ixtiyoriy)" maxLength={300} />
          {msg && <div className={msg.includes('✓') ? 'ok-text' : 'error'}>{msg}</div>}
          <button className="btn solid" onClick={send}>Saqlaş</button>
        </div>
      )}
      {list.length === 0 && <p className="muted">Hali baho yöq.</p>}
      {list.map((x) => {
        const u = users.find((y) => y.id === x.userId)
        return (
          <div key={x.id} className="review">
            <PersonLink p={u}><Avatar p={u} size={36} /></PersonLink>
            <div><b><PersonLink p={u}>{u ? undefined : 'Öquvçi'}</PersonLink></b> <Stars value={x.stars} /> <small className="muted">{fmtDate(x.at)}</small>
              {x.text && <p className="muted">{x.text}</p>}</div>
          </div>
        )
      })}
    </div>
  )
}

export default function Course() {
  const { id } = useParams()
  const nav = useNavigate()
  const { user, role, isStaff, isManager, orders, progress, toggleDone, hasAccess, courseById, teacherOf, tasks, courseRating, teacherRating, courseStudents } = useApp()
  const [idx, setIdx] = useState(0)
  const [tab, setTab] = useState('about')
  const [pay, setPay] = useState(false)
  const c = courseById(id)
  if (!c) return <Navigate to="/" replace />

  const access = hasAccess(c.id)
  const t = teacherOf(c)
  const my = user ? orders.filter((o) => o.userId === user.id && o.courseId === c.id).sort((a, b) => b.expiresAt - a.expiresAt) : []
  const last = my[0]
  const lesson = c.lessons[idx]
  const unlocked = !!lesson && (access || idx === 0)
  const done = (user && progress[`${user.id}:${c.id}`]) || []
  const cTasks = tasks.filter((x) => x.courseId === c.id)
  const r = courseRating(c.id)
  const buyNow = () => (user ? setPay(true) : nav('/kiris', { state: { from: `/kurs/${c.id}` } }))
  const TABS = [['about', 'Kurs haqida'], ['tasks', `Vazifalar (${cTasks.length})`], ['reviews', `Sharhlar (${r.n})`]]

  return (
    <main className="container course-page">
      <div className="c-top">
        <Link to="/" state={{ scroll: 'kurslar' }} className="back-btn" aria-label="Kurslar" title="Kurslar"><Icon name="chevron-left" size={20} /></Link>
        <Link to="/" state={{ scroll: 'kurslar', cat: c.category }} className="cat-btn" title={`${c.category} kurslari`}><Icon name={categoryIcon(c.category)} size={16} /> {c.category}</Link>
      </div>
      <h1 className="c-title">{c.title}</h1>
      <div className="c-meta">{r.n > 0 && <Stars value={r.avg} n={r.n} />}{courseStudents(c.id) > 0 && <span className="muted">{courseStudents(c.id)} ta öquvçi</span>}<span className="muted">{c.level}</span><span className="muted">{c.months} oy</span><span className="muted">{c.lessons.length} ta dars</span></div>

      <div className="course-grid">
        <section>
          <div className="player">
            {unlocked ? (
              <iframe key={lesson.video + idx} src={`https://www.youtube-nocookie.com/embed/${ytId(lesson.video)}`} title={lesson.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
            ) : lesson ? (
              <div className="locked">
                <div className="lock"><Icon name="lock" size={44} /></div>
                <h3>Bu dars qulflangan</h3>
                <p className="muted">Birinçi dars — sinov. Qolgan darslarni körişi uçun kursni sotib oling.</p>
                {!isStaff && <button className="btn accent" onClick={buyNow}>Sotib olış — {money(c.price)}</button>}
              </div>
            ) : (
              <div className="locked"><h3>Darslar hali qöşilmagan</h3></div>
            )}
          </div>
          {lesson && (
            <div className="lesson-bar">
              <div>
                <h2>{idx + 1}. {lesson.title}</h2>
                {idx === 0 && !access && <span className="tag">Bepul sinov dars</span>}
              </div>
              {user && access && (
                <button className="btn ghost" onClick={() => toggleDone(c.id, idx)}>
                  {done.includes(idx) ? '✓ Körildi' : 'Körildi deb belgilaş'}
                </button>
              )}
            </div>
          )}

          <div className="tabs">
            {TABS.map(([k, n]) => <button key={k} className={'filter' + (tab === k ? ' active' : '')} onClick={() => setTab(k)}>{n}</button>)}
          </div>

          {tab === 'about' && (
            <>
              <div className="card about">
                <h3>Kurs haqida</h3>
                <p className="muted pre">{c.about || c.desc}</p>
                {c.learn?.length > 0 && <><h4>Kursda nimalarni örganasiz</h4><ul className="ticks">{c.learn.map((x) => <li key={x}>{x}</li>)}</ul></>}
                {c.requirements?.length > 0 && <><h4>Talablar</h4><ul>{c.requirements.map((x) => <li key={x}>{x}</li>)}</ul></>}
                {c.audience?.length > 0 && <><h4>Kim uçun</h4><ul>{c.audience.map((x) => <li key={x}>{x}</li>)}</ul></>}
                <div className="facts">
                  <div><small>Davomiyligi</small><b>{c.months} oy</b></div>
                  <div><small>Daraja</small><b>{c.level}</b></div>
                  <div><small>Darslar</small><b>{c.lessons.length} ta</b></div>
                  <div><small>Vazifalar</small><b>{cTasks.length} ta</b></div>
                  <div><small>Dostup</small><b>1 yil</b></div>
                </div>
                <p className="muted lvl-hint">Daraja — {LEVEL_HINT[c.level] || c.level}</p>
              </div>
              {t && (
                <div className="card teacher-card">
                  <Avatar p={t} size={72} />
                  <div>
                    <h3>Öqituvçi: <Link to={`/mentor/${t.id}`} className="acc">{t.firstName} {t.lastName}</Link></h3>
                    {teacherRating(t.id).n > 0 && <Stars value={teacherRating(t.id).avg} n={teacherRating(t.id).n} />}
                    {t.experience && <p><b>Tajriba:</b> {t.experience}</p>}
                    {t.bio && <p className="muted">{t.bio}</p>}
                  </div>
                </div>
              )}
            </>
          )}
          {tab === 'tasks' && (cTasks.length ? cTasks.map((x) => <TaskItem key={x.id} t={x} access={access} />) : <div className="empty">Bu kursda hali vazifa yöq.</div>)}
          {tab === 'reviews' && <Reviews c={c} canReview={!!user && my.length > 0} />}
        </section>

        <aside>
          <div className="card buy-card">
            {isStaff ? (
              <>
                <b className="ok-text">{isManager ? '✓ Admin dostup' : '✓ Öz kursingiz'}</b>
                <p className="muted">Barça darslar ochiq. {role === 'teacher' ? '' : 'Statistika va tahrirlaş Admin panelda.'}</p>
              </>
            ) : access ? (
              <>
                <b className="ok-text">✓ Sizda dostup bor</b>
                <p className="muted">{fmtDate(last.expiresAt)} sanagaça faol</p>
                <small className="muted">Körilgan: {done.length}/{c.lessons.length} dars</small>
                <div className="bar"><i style={{ width: `${(done.length / Math.max(1, c.lessons.length)) * 100}%` }} /></div>
              </>
            ) : (
              <>
                <strong className="price">{money(c.price)}</strong>
                <p className="muted">{last ? `Dostup muddati ${fmtDate(last.expiresAt)} da tugagan. ` : ''}1 yillik dostup</p>
                <button className="btn accent block" onClick={buyNow}>{last ? 'Dostupni yangilaş' : 'Kursni sotib olış'}</button>
              </>
            )}
          </div>
          <div className="card lessons">
            <h3>Darslar röyxati</h3>
            {c.lessons.map((l, i) => (
              <button key={i} className={'lesson' + (i === idx ? ' active' : '')} onClick={() => setIdx(i)}>
                <span className="ico"><Icon size={15} name={access || i === 0 ? (done.includes(i) ? 'check' : 'play') : 'lock'} /></span>
                <span className="lt">{i + 1}. {l.title}</span>
                <small>{l.duration}</small>
              </button>
            ))}
          </div>
        </aside>
      </div>
      {pay && <Checkout c={c} onClose={() => setPay(false)} />}
    </main>
  )
}
