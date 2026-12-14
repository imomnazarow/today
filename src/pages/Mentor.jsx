import { Link, Navigate, useParams } from 'react-router-dom'
import { useApp } from '../store.jsx'
import { Avatar, Stars } from '../components/ui.jsx'
import { CourseCard } from './Home.jsx'
import { Icon } from '../components/Icon.jsx'

export default function Mentor() {
  const { id } = useParams()
  const { staff, courses, teacherRating, courseStudents } = useApp()
  const t = staff.find((s) => s.id === id && s.role === 'teacher' && (s.status || 'active') === 'active')
  if (!t) return <Navigate to="/" replace />
  const cs = courses.filter((c) => c.teacherId === t.id)
  const r = teacherRating(t.id)
  const students = cs.reduce((s, c) => s + courseStudents(c.id), 0)
  return (
    <main className="container catalog">
      <Link to="/" state={{ scroll: 'kurslar' }} className="back-btn" aria-label="Kurslar" title="Kurslar"><Icon name="chevron-left" size={20} /></Link>
      <div className="card teacher-card big">
        <Avatar p={t} size={110} />
        <div>
          <h2>{t.firstName} {t.lastName}</h2>
          {r.n > 0 && <Stars value={r.avg} n={r.n} />}
          <p><b>Tajriba:</b> {t.experience || '—'} &nbsp; <b>Kurslar:</b> {cs.length} &nbsp; <b>Öquvçilar:</b> {students}</p>
          {t.bio && <p className="muted pre">{t.bio}</p>}
        </div>
      </div>
      <h3 style={{ margin: '32px 0 16px' }}>Kurslari</h3>
      {cs.length ? <div className="grid">{cs.map((c) => <CourseCard key={c.id} c={c} />)}</div> : <div className="empty">Hali kurs yöq.</div>}
    </main>
  )
}
