import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { fmtDateTime, fullName } from '../data.js'
import { useApp } from '../store.jsx'
import { Modal, Avatar, PersonLink, Rank } from '../components/ui.jsx'
import { Icon } from '../components/Icon.jsx'
import FileList from '../components/FileList.jsx'

const isUrl = (s) => /^https?:\/\//i.test(s)

function GradeModal({ s, onClose }) {
  const { users, tasks, courseById, gradeSub } = useApp()
  const st = users.find((u) => u.id === s.userId)
  const t = tasks.find((x) => x.id === s.taskId)
  const [score, setScore] = useState(s.score ?? '')
  const [comment, setComment] = useState(s.comment || '')
  const [err, setErr] = useState('')
  const save = () => { const r = gradeSub(s.id, score, comment); r.ok ? onClose() : setErr(r.error) }
  return (
    <Modal title="Vazifani tekşiriş" onClose={onClose}>
      <p><b>{fullName(st)}</b> — {courseById(s.courseId)?.title}</p>
      <p className="muted">Vazifa: {t?.title} (maks. {t?.maxScore} ball)</p>
      <div className="card inner"><p className="pre">{s.text || '—'}</p>
        <FileList files={s.files} />
        {s.link && (isUrl(s.link) ? <a className="acc" href={s.link} target="_blank" rel="noopener noreferrer">{s.link}</a> : <span>{s.link}</span>)}</div>
      <label>Ball (0–{t?.maxScore})<input type="number" min="0" max={t?.maxScore} value={score} onChange={(e) => setScore(e.target.value)} /></label>
      <label>Izoh<textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} /></label>
      {err && <div className="error">{err}</div>}
      <button className="btn accent block" onClick={save}>Ball qöyiş</button>
    </Modal>
  )
}

function TaskModal({ task, courses, onClose }) {
  const { saveTask, staffer } = useApp()
  const [f, setF] = useState(task || { title: '', desc: '', maxScore: 100, courseId: courses[0]?.id || '' })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const save = () => {
    if (!f.title.trim() || !f.courseId) return setErr('Sarlavha va kursni tanlang')
    const max = Number(f.maxScore)
    if (!max || max < 1 || max > 1000) return setErr('Maksimal ball 1–1000 oralığida bölişi kerak')
    const r = saveTask({ ...f, title: f.title.trim(), maxScore: max, id: task?.id || 'T-' + Date.now().toString(36), createdBy: task?.createdBy || staffer.id, createdAt: task?.createdAt || Date.now() })
    r.ok ? onClose() : setErr(r.error)
  }
  return (
    <Modal title={task ? 'Vazifani tahrirlaş' : 'Yangi vazifa'} onClose={onClose}>
      <label>Kurs<select value={f.courseId} onChange={set('courseId')} disabled={!!task}>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
      <label>Sarlavha<input value={f.title} onChange={set('title')} /></label>
      <label>Tavsif<textarea rows={4} value={f.desc} onChange={set('desc')} /></label>
      <label>Maksimal ball<input type="number" value={f.maxScore} onChange={set('maxScore')} /></label>
      {err && <div className="error">{err}</div>}
      <button className="btn accent block" onClick={save}>Saqlaş</button>
    </Modal>
  )
}

export default function Teacher() {
  const { isStaff, isManager, isTeacher, staffer, courses, tasks, subs, users, orders, courseById, deleteTask } = useApp()
  const [tab, setTab] = useState('pending')
  const [grade, setGrade] = useState(null)
  const [taskM, setTaskM] = useState(null)
  const [rc, setRc] = useState('')
  if (!isStaff) return <Navigate to="/kiris" state={{ from: '/ustoz' }} replace />

  const mine = isManager ? courses : courses.filter((c) => c.teacherId === staffer.id)
  const ids = new Set(mine.map((c) => c.id))
  const all = subs.filter((s) => ids.has(s.courseId)).sort((a, b) => b.at - a.at)
  const pending = all.filter((s) => s.score == null)
  const rows = tab === 'pending' ? pending : all.filter((s) => s.score != null)
  const myTasks = tasks.filter((t) => ids.has(t.courseId))
  const inSet = (u, set) => orders.some((o) => o.userId === u.id && set.has(o.courseId))
  const scoreIn = (uid, set) => subs.filter((s) => s.userId === uid && s.score != null && set.has(s.courseId))
  const enrolled = users.filter((u) => inSet(u, ids))
  const rset = rc ? new Set([rc]) : ids
  const ranked = users.filter((u) => inSet(u, rset)).map((u) => ({ u, list: scoreIn(u.id, rset) }))
    .map(({ u, list }) => ({ u, score: list.reduce((a, s) => a + s.score, 0), done: list.length })).sort((a, b) => b.score - a.score || b.done - a.done)

  return (
    <main className="container admin">
      <div className="admin-head">
        <div><h2>{isTeacher ? 'Öqituvçi paneli' : 'Vazifalar va tekşiriş'}</h2><p className="muted">{isManager ? 'Barça kurslar' : 'Sizning kurslaringiz'} • {pending.length} ta tekşirilmagan</p></div>
        {mine.length > 0 && <button className="btn solid" onClick={() => setTaskM('new')}><Icon name="plus" size={16} /> Yangi vazifa</button>}
      </div>
      {mine.length === 0 && <div className="empty">Sizga hali kurs biriktirilmagan.</div>}
      <div className="tabs">
        {[['pending', `Tekşirilmagan (${pending.length})`], ['students', `Öquvçilar (${enrolled.length})`], ['rating', 'Reyting'], ['graded', 'Tekşirilgan'], ['tasks', `Vazifalar (${myTasks.length})`]].map(([k, n]) =>
          <button key={k} className={'filter' + (tab === k ? ' active' : '')} onClick={() => setTab(k)}>{n}</button>)}
      </div>

      {tab === 'students' && (
        <div className="card"><div className="table-wrap"><table>
          <thead><tr><th>Öquvçi</th><th>Kurslari</th><th>Ball</th><th>Tekşirilgan vazifa</th>{isManager && <th>Aloqa</th>}</tr></thead>
          <tbody>{enrolled.map((u) => {
            const cids = [...new Set(orders.filter((o) => o.userId === u.id && ids.has(o.courseId)).map((o) => o.courseId))]
            const l = scoreIn(u.id, ids)
            return (
              <tr key={u.id}>
                <td><span className="who"><PersonLink p={u}><Avatar p={u} size={30} /></PersonLink> <PersonLink p={u} /></span></td>
                <td className="wrap">{cids.map((cid) => <span key={cid} className="tag mini">{courseById(cid)?.title.split(/[:(]/)[0]}</span>)}</td>
                <td><b className="acc">{l.reduce((a, s) => a + s.score, 0)}</b></td><td>{l.length}</td>{isManager && <td>{u.contact}</td>}
              </tr>)
          })}</tbody></table>
          {!enrolled.length && <div className="empty">Kurslarga hali öquvçi yözilmagan.</div>}</div></div>
      )}
      {tab === 'rating' && (
        <div className="card">
          <div className="tbar"><select value={rc} onChange={(e) => setRc(e.target.value)}><option value="">Barça kurslar</option>{mine.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
          <div className="table-wrap"><table>
            <thead><tr><th>#</th><th>Öquvçi</th><th>Tekşirilgan vazifa</th><th>Ball</th></tr></thead>
            <tbody>{ranked.map((x, i) => (
              <tr key={x.u.id}><td><Rank i={i} /></td>
                <td><span className="who"><PersonLink p={x.u}><Avatar p={x.u} size={30} /></PersonLink> <PersonLink p={x.u} /></span></td>
                <td>{x.done}</td><td><b className="acc">{x.score}</b></td></tr>))}</tbody></table>
            {!ranked.length && <div className="empty">Hali reyting yöq.</div>}</div>
        </div>
      )}
      {(tab === 'pending' || tab === 'graded') && (
        <div className="card"><div className="table-wrap"><table>
          <thead><tr><th>Öquvçi</th><th>Kurs</th><th>Vazifa</th><th>Yuborilgan</th><th>Ball</th><th></th></tr></thead>
          <tbody>{rows.map((s) => {
            const t = tasks.find((x) => x.id === s.taskId)
            return <tr key={s.id}><td><PersonLink id={s.userId} /></td><td className="wrap">{courseById(s.courseId)?.title}</td><td>{t?.title}</td><td>{fmtDateTime(s.at)}</td>
              <td>{s.score == null ? '—' : `${s.score}/${t?.maxScore}`}</td>
              <td><button className="btn ghost sm" onClick={() => setGrade(s)}>{s.score == null ? 'Tekşiriş' : 'Özgartiriş'}</button></td></tr>
          })}</tbody></table>
          {!rows.length && <div className="empty">{tab === 'pending' ? 'Tekşirilmagan vazifa yöq' : 'Hali tekşirilgan vazifa yöq'}</div>}</div></div>
      )}
      {tab === 'tasks' && (
        <div className="card"><div className="table-wrap"><table>
          <thead><tr><th>Vazifa</th><th>Kurs</th><th>Maks. ball</th><th>Yuborilgan</th><th></th></tr></thead>
          <tbody>{myTasks.map((t) => (
            <tr key={t.id}><td>{t.title}</td><td className="wrap">{courseById(t.courseId)?.title}</td><td>{t.maxScore}</td><td>{subs.filter((s) => s.taskId === t.id).length}</td>
              <td className="acts"><button className="btn ghost sm" onClick={() => setTaskM(t)}>Tahrirlaş</button>
                <button className="btn ghost sm danger" onClick={() => confirm("Vazifa va uning javoblari öçiriladi. Davom etasizmi?") && deleteTask(t.id)}>Öçiriş</button></td></tr>))}</tbody></table>
          {!myTasks.length && <div className="empty">Hali vazifa yöq.</div>}</div></div>
      )}
      {grade && <GradeModal s={subs.find((x) => x.id === grade.id) || grade} onClose={() => setGrade(null)} />}
      {taskM && <TaskModal task={taskM === 'new' ? null : taskM} courses={mine} onClose={() => setTaskM(null)} />}
    </main>
  )
}
