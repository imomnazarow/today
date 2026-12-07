import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { fmtDate, BRAND } from '../data.js'
import { useApp } from '../store.jsx'
import { Avatar, Stars, PersonLink, Rank } from '../components/ui.jsx'

export default function Leaderboard() {
  const { me, courses, leaderboard, user, platformRating, pReviews, users, courseRating } = useApp()
  const [cid, setCid] = useState('')
  const list = leaderboard(cid || null)
  const pr = platformRating()
  const recent = [...pReviews].sort((a, b) => b.at - a.at).slice(0, 4)
  if (!me) return <Navigate to="/kiris" state={{ from: '/reyting' }} replace />
  const medal = (i) => <Rank i={i} />

  return (
    <main className="container catalog">
      <div className="cat-head">
        <div><h2>Reyting</h2></div>
        <label className="sel">Kurs böyiça filtr
          <select value={cid} onChange={(e) => setCid(e.target.value)}>
            <option value="">Barça kurslar</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </label>
      </div>

      <div className="rank-grid">
        <div className="card">
          <h3>Öquvçilar reytingi</h3>
          {cid && courseRating(cid).n > 0 && <p className="muted">Kurs bahosi: <Stars value={courseRating(cid).avg} n={courseRating(cid).n} /></p>}
          <div className="table-wrap"><table>
            <thead><tr><th>#</th><th>Öquvçi</th><th>Bajarilgan vazifa</th><th>Ball</th></tr></thead>
            <tbody>{list.map((x, i) => (
              <tr key={x.user.id} className={x.user.id === user?.id ? 'me-row' : ''}>
                <td>{medal(i)}</td>
                <td><span className="who"><PersonLink p={x.user}><Avatar p={x.user} size={30} /></PersonLink> <PersonLink p={x.user} /></span></td>
                <td>{x.done}</td><td><b className="acc">{x.score}</b></td>
              </tr>))}</tbody></table>
            {!list.length && <div className="empty">Hali reyting yöq.</div>}</div>
        </div>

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
    </main>
  )
}
