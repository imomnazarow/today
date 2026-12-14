import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet } from 'react-router-dom'
import { useApp } from '../store.jsx'
import { fmtDate, fmtDateTime, ytId, fmtDur } from '../data.js'
import { Avatar, Rank } from '../components/ui.jsx'
import { Icon } from '../components/Icon.jsx'

export function PanelLayout() {
  const { user, isStaff } = useApp()
  if (isStaff) return <Navigate to="/profil" replace />
  if (!user) return <Navigate to="/kiris" state={{ from: '/panel' }} replace />
  const items = [['/panel', 'Bosh sahifa', 'home', true], ['/panel/kurslar', 'Kurslarim', 'book'], ['/panel/vazifalar', 'Vazifalar', 'clipboard'],
    ['/panel/yutuqlar', 'Yutuqlar', 'trophy'], ['/panel/reyting', 'Reyting', 'chart'], ['/panel/profil', 'Profil', 'user']]
  return (
    <div className="panel">
      <aside className="side">
        {items.map(([to, n, i, end]) => (
          <NavLink key={to} to={to} end={end} className="side-link"><span className="si"><Icon name={i} size={19} /></span><span>{n}</span></NavLink>
        ))}
      </aside>
      <section className="panel-main"><Outlet /></section>
    </div>
  )
}

function Ring({ value, size = 150 }) {
  const r = (size - 18) / 2, c = 2 * Math.PI * r
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${value}%`}>
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" />
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" className="ring-t">{value}%</text>
    </svg>
  )
}

const WD = ['Yak', 'Duş', 'Seş', 'Çor', 'Pay', 'Jum', 'Şan']

export function Dashboard() {
  const { user, myOrders, courseById, progress, toggleDone, activity, subs, tasks, leaderboard, userScore, usageSeconds, streakOf } = useApp()
  const now = Date.now()
  const uniq = [...new Map(myOrders.filter((o) => o.expiresAt > now).map((o) => courseById(o.courseId)).filter(Boolean).map((c) => [c.id, c])).values()]
  const [cid, setCid] = useState('')
  const [idx, setIdx] = useState(null)
  const doneOf = (c) => (progress[`${user.id}:${c.id}`] || []).filter((i) => i < c.lessons.length)
  const cur = uniq.find((c) => c.id === cid) || uniq[0]
  const nextOf = (c) => { const d = doneOf(c); const i = c.lessons.findIndex((_, k) => !d.includes(k)); return i < 0 ? 0 : i }
  const li = cur ? (idx != null && idx < cur.lessons.length ? idx : nextOf(cur)) : 0
  const lesson = cur?.lessons[li]

  const total = uniq.reduce((s, c) => s + c.lessons.length, 0)
  const done = uniq.reduce((s, c) => s + doneOf(c).length, 0)
  const pct = total ? Math.round((done / total) * 100) : 0
  const days = [...Array(7)].map((_, i) => {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - i))
    const s = d.getTime(), e = s + 86400000
    return { k: WD[d.getDay()], v: activity.filter((a) => a.u === user.id && a.t >= s && a.t < e).length }
  })
  const maxDay = Math.max(1, ...days.map((d) => d.v))
  const perf = uniq.slice(0, 4).map((c) => {
    const ts = tasks.filter((t) => t.courseId === c.id)
    const max = ts.reduce((s, t) => s + t.maxScore, 0)
    const got = subs.filter((s) => s.userId === user.id && s.courseId === c.id && s.score != null).reduce((a, s) => a + s.score, 0)
    return { c, v: max ? Math.round((got / max) * 100) : 0 }
  })
  const board = leaderboard(null)
  const rank = board.findIndex((x) => x.user.id === user.id) + 1
  const pick = (id) => { setCid(id); setIdx(null) }
  const st = streakOf(user.id)
  const sec = { today: usageSeconds(user.id, 'today'), week: usageSeconds(user.id, 'week'), month: usageSeconds(user.id, 'month'), year: usageSeconds(user.id, 'year') }

  return (
    <div>
      <div className="dash-top">
        <div><h2>Salom, {user.firstName}!</h2><p className="muted">Bugun nimani örganamiz?</p></div>
        <div className="dash-chips">
          <div className="dash-chip"><Avatar p={user} size={40} /><div><b>{userScore(user.id)} ball</b>
            <Link to="/panel/reyting#men" className="rank-link" title="Reytingdagi örnimni körış">{rank ? `Reytingda #${rank}` : 'Reytingga kirmagan'}</Link></div></div>
          <Link to="/panel/yutuqlar" className={'dash-chip streak' + (st.current ? ' on' : '')} title="Ketma-ket kunlar"><Icon name="flame" size={24} /><div><b>{st.current} kun</b><small className="muted">Seriya</small></div></Link>
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-main">
          {cur && lesson ? (
            <div className="card">
              <div className="card-h">
                <h3>Video darslar</h3>
                <select value={cur.id} onChange={(e) => pick(e.target.value)}>{uniq.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
              </div>
              <div className="player">
                <iframe key={cur.id + li} src={`https://www.youtube-nocookie.com/embed/${ytId(lesson.video)}`} title={lesson.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
              </div>
              <div className="lesson-bar">
                <div><h2>{li + 1}. {lesson.title}</h2><small className="muted">{cur.title}</small></div>
                <div className="acts">
                  <button className="btn ghost" onClick={() => toggleDone(cur.id, li)}>{doneOf(cur).includes(li) ? '✓ Körildi' : 'Körildi deb belgilaş'}</button>
                  <button className="btn accent" disabled={li >= cur.lessons.length - 1} onClick={() => setIdx(li + 1)}>Keyingi dars →</button>
                </div>
              </div>
            </div>
          ) : (
            <div className="empty">Hali faol kursingiz yöq. <Link to="/" className="acc">Katalogdan kurs tanlang →</Link></div>
          )}

          <h3 className="dash-h">Öqiş jarayoni</h3>
          <div className="dash-row">
            <div className="card center"><small className="muted">Umumiy progress</small><Ring value={pct} /></div>
            <div className="card"><small className="muted">Körilgan darslar: <b className="acc">{done}/{total}</b></small>
              <div className="wk">{days.map((d) => (
                <div key={d.k + d.v} className="wk-col" title={`${d.v} ta dars`}><i style={{ height: `${Math.max(4, (d.v / maxDay) * 100)}%` }} /><small>{d.k}</small></div>))}</div></div>
            <div className="card"><small className="muted">Kurslar böyiça natija</small>
              {perf.length ? perf.map(({ c, v }) => (
                <div key={c.id} className="perf"><span title={c.title}>{c.title.split(/[:(]/)[0]}</span><div className="bar"><i style={{ width: v + '%' }} /></div><b>{v}%</b></div>
              )) : <p className="muted">Ma'lumot yöq</p>}</div>
          </div>

          <h3 className="dash-h">Platformada vaqt</h3>
          <div className="time-row">
            {[['Bugun', sec.today], ['Bu hafta', sec.week], ['Bu oy', sec.month], ['Bu yil', sec.year]].map(([n, v]) => (
              <div key={n} className="card tstat"><small className="muted">{n}</small><b>{fmtDur(v)}</b></div>))}
            <div className="card tstat streak-card"><small className="muted">Seriya</small><b><Icon name="flame" size={18} className="gold" /> {st.current} kun</b><small className="muted">Eng uzun: {st.longest} kun</small></div>
          </div>

          <h3 className="dash-h">Kabinet</h3>
          <div className="dash-row">
            <div className="card"><h4>Davom etiş</h4>
              {uniq.slice(0, 3).map((c) => { const p = Math.round((doneOf(c).length / Math.max(1, c.lessons.length)) * 100); return (
                <Link key={c.id} to={`/kurs/${c.id}`} className="mini-c"><span>{c.title.split(/[:(]/)[0]}</span><div className="bar"><i style={{ width: p + '%' }} /></div><small className="muted">{p}%</small></Link>) })}
              {!uniq.length && <p className="muted">Faol kurs yöq</p>}</div>
            <div className="card"><h4>Faol kurslar ({uniq.length})</h4>
              {uniq.map((c) => <Link key={c.id} to={`/kurs/${c.id}`} className="mini-c"><span>{c.title}</span><span className="acc">›</span></Link>)}
              {!uniq.length && <p className="muted">Hali yöq</p>}</div>
            <div className="card"><h4>Reyting</h4>
              {board.slice(0, 3).map((x, i) => (
                <div key={x.user.id} className={'mini-c' + (x.user.id === user.id ? ' me' : '')}><span className="who"><Rank i={i} /> {x.user.firstName} {x.user.lastName}</span><b className="acc">{x.score}</b></div>))}
              {!board.length && <p className="muted">Hali reyting yöq</p>}
              <Link to="/panel/reyting" className="acc">Batafsil →</Link></div>
          </div>
        </div>

        <aside className="card curr">
          <small className="muted">Kurs dasturi</small>
          <h3>{cur ? cur.title : '—'}</h3>
          {cur?.lessons.map((l, i) => {
            const d = doneOf(cur).includes(i)
            return (
              <button key={i} className={'lesson' + (i === li ? ' active' : '')} onClick={() => setIdx(i)}>
                <span className="ico"><Icon size={15} name={d ? 'check' : i === li ? 'play' : 'circle'} /></span><span className="lt">{i + 1}. {l.title}</span><small>{l.duration}</small>
              </button>)
          })}
        </aside>
      </div>
    </div>
  )
}

export function MyCourses() {
  const { user, myOrders, courseById, progress } = useApp()
  const now = Date.now()
  const items = [...myOrders].sort((a, b) => b.date - a.date).map((o) => ({ o, c: courseById(o.courseId) })).filter((x) => x.c)
  if (!items.length) return <div className="empty">Hali kurs sotib olmagansiz. <Link to="/" className="acc">Katalogga ötiş →</Link></div>
  return (
    <div className="grid">
      {items.map(({ o, c }) => {
        const active = o.expiresAt > now
        const n = (progress[`${user.id}:${c.id}`] || []).length
        return (
          <Link key={o.id} to={`/kurs/${c.id}`} className="course-card">
            <div className="cc-top">
              <div className="cc-tags"><span className="tag">{c.category}</span><span className={'badge ' + (active ? 'own' : 'off')}>{active ? 'FAOL' : 'MUDDATI TUGAGAN'}</span></div>
              <h3>{c.title}</h3>
            </div>
            <div className="cc-body">
              <div><small className="muted">Körilgan: {n}/{c.lessons.length} dars</small><div className="bar"><i style={{ width: (n / Math.max(1, c.lessons.length)) * 100 + '%' }} /></div></div>
              <div className="cc-foot"><small className="muted">{fmtDate(o.expiresAt)} gaça</small><span className="acc">{active ? 'Davom etiş →' : 'Yangilaş →'}</span></div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

export function MyTasks() {
  const { user, subs, tasks, courseById } = useApp()
  const mine = subs.filter((s) => s.userId === user.id).sort((a, b) => b.at - a.at)
  return (
    <div className="card"><div className="table-wrap"><table>
      <thead><tr><th>Kurs</th><th>Vazifa</th><th>Ball</th><th>Izoh</th><th>Yuborilgan</th></tr></thead>
      <tbody>{mine.map((s) => {
        const t = tasks.find((x) => x.id === s.taskId)
        return <tr key={s.id}><td className="wrap">{courseById(s.courseId)?.title}</td><td>{t?.title}</td>
          <td>{s.score == null ? <span className="muted">Tekşirilmoqda</span> : <b className="acc">{s.score}/{t?.maxScore}</b>}</td>
          <td className="wrap">{s.comment || '—'}</td><td>{fmtDateTime(s.at)}</td></tr>
      })}</tbody></table>
      {!mine.length && <div className="empty">Hali vazifa yuborilmagan. Vazifalar kurs sahifasidagi «Vazifalar» bölimida.</div>}</div></div>
  )
}
