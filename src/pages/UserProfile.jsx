import { Link, Navigate, useParams } from 'react-router-dom'
import { fmtDate, ROLE_LABEL, money } from '../data.js'
import { useApp } from '../store.jsx'
import { Avatar } from '../components/ui.jsx'
import { Icon } from '../components/Icon.jsx'
import { buildAchievements, achievementCtx } from '../achievements.js'
import { userReport } from '../reports.js'

// Ommaviy (cheklangan) profil. Telefon/email va yoş faqat admin va egasiga körinadi.
export default function UserProfile() {
  const { id } = useParams()
  const A = useApp()
  const { me, isManager, users, staff, orders, subs, progress, tasks, courses, leaderboard, staffer, activity, usage, certs, reviews } = A
  if (!me) return <Navigate to="/kiris" state={{ from: `/u/${id}` }} replace />
  const u = users.find((x) => x.id === id)
  const s = staff.find((x) => x.id === id)
  if (s?.role === 'teacher') return <Navigate to={`/mentor/${id}`} replace />
  const p = u || s
  if (!p) return <Navigate to="/" replace />

  const role = u ? 'student' : s.role
  const ctx = u ? achievementCtx(u.id, { orders, subs, progress, tasks, activity, usage, certs, reviews }) : null
  const st = ctx ? { score: ctx.score, graded: ctx.grad.length, lessons: ctx.lessons } : null
  const rank = u ? leaderboard(null).findIndex((x) => x.user.id === u.id) + 1 : 0
  const cs = u ? [...new Set(orders.filter((o) => o.userId === u.id).map((o) => o.courseId))].map((cid) => courses.find((c) => c.id === cid)).filter(Boolean) : []
  const earned = ctx ? buildAchievements(ctx).filter((a) => a.done) : []
  const mine = me.id === p.id
  const spent = u ? orders.filter((o) => o.userId === u.id).reduce((a, o) => a + o.price, 0) : 0

  return (
    <main className="container catalog">
      <div className="card teacher-card big">
        <Avatar p={p} size={110} />
        <div>
          <h2>{p.firstName} {p.lastName}</h2>
          <span className="tag">{ROLE_LABEL[role]}</span>
          {p.bio && <p className="muted pre">{p.bio}</p>}
          <p className="muted">Platformada: {fmtDate(p.createdAt)} dan beri</p>
          {mine && <Link to={u ? '/panel/profil' : '/profil'} className="acc">Profilimni tahrirlaş →</Link>}
        </div>
      </div>

      {u && (
        <>
          <div className="kpis" style={{ marginTop: 20 }}>
            <div className="card kpi"><small>Jami ball</small><b>{st.score}</b></div>
            <Link to="/panel/reyting#men" className="card kpi stat-link"><small>Reytingda</small><b>{rank ? `#${rank}` : '—'}</b></Link>
            <div className="card kpi"><small>Seriya</small><b><Icon name="flame" size={18} className="gold" /> {ctx.streak.current} kun</b></div>
            <div className="card kpi"><small>Tekşirilgan vazifalar</small><b>{st.graded}</b></div>
            <div className="card kpi"><small>Körilgan darslar</small><b>{st.lessons}</b></div>
          </div>
          <div className="admin-grid">
            <div className="card"><h3>Kurslari</h3>
              {cs.length ? cs.map((c) => <p key={c.id}><Link to={`/kurs/${c.id}`} className="acc">{c.title}</Link></p>) : <p className="muted">Hali kurs yöq</p>}</div>
            <div className="card"><h3>Yutuqlari</h3>
              {earned.length ? <div className="ach-row">{earned.map((a) => <span key={a.id} className="tag" title={a.desc}><Icon name={a.icon} size={13} /> {a.title}</span>)}</div> : <p className="muted">Hali yutuq yöq</p>}</div>
          </div>
        </>
      )}

      {isManager && (
        <div className="card" style={{ marginTop: 20 }}>
          <h3>Maxfiy ma'lumotlar <small className="muted">(faqat admin va egasi körada)</small></h3>
          <div className="facts">
            <div><small>ID</small><b>{p.id}</b></div>
            {u && <div><small>Telefon / email</small><b>{u.contact}</b></div>}
            {u && <div><small>Yoş</small><b>{u.age}</b></div>}
            {s && <div><small>Login</small><b>{s.login}</b></div>}
            {u && <div><small>Sarflagan</small><b>{money(spent)}</b></div>}
          </div>
          {u && <button className="btn ghost" style={{ marginTop: 16 }} onClick={() => { userReport({ users, orders, courses, subs, tasks }, u, staffer); A.log('Foydalanuvçi hisobotini yükladi', `${u.id} ${u.firstName} ${u.lastName}`) }}><Icon name="download" size={16} /> Hisobot (CSV)</button>}
        </div>
      )}
    </main>
  )
}
