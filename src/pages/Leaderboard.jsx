import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { fmtDate, fmtDur, BRAND } from '../data.js'
import { useApp } from '../store.jsx'
import { Avatar, Stars, PersonLink, Rank } from '../components/ui.jsx'
import { Icon } from '../components/Icon.jsx'

const TABS = [['ball', 'Ball'], ['today', 'Bugun'], ['week', 'Hafta'], ['month', 'Oy'], ['year', 'Yil'], ['streak', 'Seriya']]
const TITLE = { ball: 'Ball böyiça', today: 'Bugun eng köp vaqt', week: 'Bu hafta eng köp vaqt', month: 'Bu oy eng köp vaqt', year: 'Bu yil eng köp vaqt', streak: 'Eng uzun seriya (ketma-ket kunlar)' }

export default function Leaderboard() {
  const { me, courses, leaderboard, user, users, platformRating, pReviews, courseRating, usageSeconds, streakOf } = useApp()
  const loc = useLocation()
  const [tab, setTab] = useState('ball')
  const [cid, setCid] = useState('')

  let rows = []
  if (tab === 'ball') rows = leaderboard(cid || null).map((x) => ({ user: x.user, a: x.score, b: x.done }))
  else if (tab === 'streak') {
    rows = users.map((u) => { const s = streakOf(u.id); return { user: u, a: s.current, b: s.longest } }).filter((x) => x.b > 0)
      .sort((p, q) => q.a - p.a || q.b - p.b)
  } else {
    rows = users.map((u) => ({ user: u, a: usageSeconds(u.id, tab), b: streakOf(u.id).current })).filter((x) => x.a > 0).sort((p, q) => q.a - p.a)
  }
  const myIdx = rows.findIndex((x) => x.user.id === user?.id)
  const pr = platformRating()
  const recent = [...pReviews].sort((a, b) => b.at - a.at).slice(0, 4)

  // «Reytingda #…» bosilganda öz qatorimizga olib boradi
  useEffect(() => {
    if (loc.hash === '#men') setTimeout(() => document.getElementById('men')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80)
  }, [loc.hash, tab, rows.length])

  if (!me) return <Navigate to="/kiris" state={{ from: '/reyting' }} replace />

  const head = {
    ball: ['Bajarilgan vazifa', 'Ball'],
    streak: ['Eng uzun', 'Hozirgi seriya'],
  }[tab] || ['Seriya', 'Vaqt']
  const cell = (x) => {
    if (tab === 'ball') return [x.b, <b className="acc">{x.a}</b>]
    if (tab === 'streak') return [`${x.b} kun`, <b className="acc fl"><Icon name="flame" size={14} className="gold" /> {x.a} kun</b>]
    return [<span className="fl"><Icon name="flame" size={14} className="gold" /> {x.b}</span>, <b className="acc">{fmtDur(x.a)}</b>]
  }

  return (
    <main className="container catalog">
      <div className="cat-head">
        <div><h2>Reyting</h2><p className="muted">{TITLE[tab]}</p></div>
        {tab === 'ball' && (
          <label className="sel">Kurs böyiça filtr
            <select value={cid} onChange={(e) => setCid(e.target.value)}>
              <option value="">Barça kurslar</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>
        )}
      </div>
      <div className="tabs">
        {TABS.map(([k, n]) => <button key={k} className={'filter' + (tab === k ? ' active' : '')} onClick={() => setTab(k)}>{n}</button>)}
      </div>
      {user && (
        <div className="my-rank card">
          <Icon name="trophy" size={20} />
          {myIdx >= 0 ? <span>Sizning örningiz: <b>#{myIdx + 1}</b> / {rows.length}</span> : <span>Bu reytingda hali yöqsiz. Faol bölib, yuqoriga çiqing!</span>}
          {myIdx >= 0 && <button className="link-btn" onClick={() => document.getElementById('men')?.scrollIntoView({ block: 'center', behavior: 'smooth' })}>Körsatiş</button>}
        </div>
      )}

      <div className="rank-grid">
        <div className="card">
          <div className="table-wrap"><table>
            <thead><tr><th>#</th><th>Öquvçi</th><th>{head[0]}</th><th>{head[1]}</th></tr></thead>
            <tbody>{rows.map((x, i) => {
              const [c1, c2] = cell(x)
              const mine = x.user.id === user?.id
              return (
                <tr key={x.user.id} id={mine ? 'men' : undefined} className={mine ? 'me-row' : ''}>
                  <td><Rank i={i} /></td>
                  <td><span className="who"><PersonLink p={x.user}><Avatar p={x.user} size={30} /></PersonLink> <PersonLink p={x.user} /></span></td>
                  <td>{c1}</td><td>{c2}</td>
                </tr>)
            })}</tbody></table>
            {!rows.length && <div className="empty">Hali reyting yöq.</div>}</div>
        </div>

        <div>
          {tab === 'ball' && cid && courseRating(cid).n > 0 && <div className="card" style={{ marginBottom: 16 }}><small className="muted">Kurs bahosi</small><div><Stars value={courseRating(cid).avg} n={courseRating(cid).n} /></div></div>}
          <div className="card">
            <h3>{BRAND} reytingi</h3>
            <div className="rev-sum"><span className="big-num">{pr.avg ? pr.avg.toFixed(1) : '—'}</span><Stars value={pr.avg} n={pr.n} /></div>
            {recent.map((r) => {
              const u = users.find((x) => x.id === r.userId)
              return (
                <div key={r.id} className="review">
                  <PersonLink p={u}><Avatar p={u} size={32} /></PersonLink>
                  <div><b><PersonLink p={u}>{u ? undefined : 'Öquvçi'}</PersonLink></b> <Stars value={r.stars} /> <small className="muted">{fmtDate(r.at)}</small>
                    {r.text && <p className="muted">{r.text}</p>}</div>
                </div>
              )
            })}
            {!recent.length && <p className="muted">Hali baho yöq.</p>}
          </div>
        </div>
      </div>
    </main>
  )
}
