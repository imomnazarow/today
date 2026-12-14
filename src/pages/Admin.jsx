import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { money, fmtDate, fmtDateTime, fullName, ROLE_LABEL, BRAND } from '../data.js'
import { useApp } from '../store.jsx'
import { statsReport, userReport, logsReport, staffReport } from '../reports.js'
import { CourseModal, PromoModal, StaffModal } from '../components/AdminModals.jsx'
import { PersonLink } from '../components/ui.jsx'
import { Icon } from '../components/Icon.jsx'

function Bars({ rows }) {
  const max = Math.max(1, ...rows.map((r) => r.v))
  return (
    <div className="hbars">
      {rows.map((r) => (
        <div key={r.k} className="hbar">
          <span className="hl" title={r.k}>{r.k}</span>
          <div className="bar"><i style={{ width: `${(r.v / max) * 100}%` }} /></div>
          <b>{r.label ?? r.v}</b>
        </div>
      ))}
    </div>
  )
}

export default function Admin() {
  const A = useApp()
  const { isManager, isOwner, staffer, users, orders, courses, staff, promos, tasks, subs, reviews, pReviews, logs, pendingApps } = A
  const [tab, setTab] = useState('umumiy')
  const [q, setQ] = useState('')
  const [actor, setActor] = useState('')
  const [modal, setModal] = useState(null) // {type:'course'|'promo'|'staff', item}
  if (!isManager) return <Navigate to="/kiris" state={{ from: '/admin' }} replace />

  const now = Date.now()
  const d = { users, orders, courses, staff, promos, subs, tasks, reviews, pReviews, logs }
  const revenue = orders.reduce((s, o) => s + o.price, 0)
  const active = orders.filter((o) => o.expiresAt > now).length
  const avgAge = users.length ? Math.round(users.reduce((s, u) => s + u.age, 0) / users.length) : 0
  const buyers = new Set(orders.map((o) => o.userId)).size
  const pr = A.platformRating()
  const pending = subs.filter((s) => s.score == null).length
  const cname = (id) => courses.find((c) => c.id === id)?.title || '(öçirilgan kurs)'
  const uname = (id) => fullName(users.find((u) => u.id === id))
  const sname = (id) => { const s = staff.find((x) => x.id === id); return s ? fullName(s) : id }

  const byCourse = courses.map((c) => {
    const os = orders.filter((o) => o.courseId === c.id)
    return { ...c, sales: os.length, rev: os.reduce((s, o) => s + o.price, 0), rating: A.courseRating(c.id) }
  })
  const cats = [...new Set(courses.map((c) => c.category))].map((k) => ({ k, v: byCourse.filter((c) => c.category === k).reduce((s, c) => s + c.sales, 0) }))
  const ages = [['< 18', 0, 17], ['18–24', 18, 24], ['25–34', 25, 34], ['35+', 35, 200]].map(([k, a, b]) => ({ k, v: users.filter((u) => u.age >= a && u.age <= b).length }))
  const days = [...Array(7)].map((_, i) => {
    const dt = new Date(); dt.setHours(0, 0, 0, 0); dt.setDate(dt.getDate() - (6 - i))
    const s = dt.getTime(), e = s + 86400000
    return { k: `${dt.getDate()}.${dt.getMonth() + 1}`, users: users.filter((u) => u.createdAt >= s && u.createdAt < e).length, sales: orders.filter((o) => o.date >= s && o.date < e).length }
  })
  const maxDay = Math.max(1, ...days.map((x) => Math.max(x.users, x.sales)))
  const userRows = users.filter((u) => `${u.id} ${u.firstName} ${u.lastName} ${u.contact}`.toLowerCase().includes(q.toLowerCase()))
  const teachers = staff.filter((s) => s.role === 'teacher')
  const staffRows = isOwner ? staff : teachers
  const logRows = [...logs].reverse().filter((l) => (!actor || l.actorId === actor) && `${l.action} ${l.details} ${l.actorName}`.toLowerCase().includes(q.toLowerCase())).slice(0, 300)

  const TABS = [['umumiy', 'Umumiy'], ['users', 'Foydalanuvçilar'], ['courses', 'Kurslar'], ['promos', 'Promokodlar'], ['sales', 'Sotuvlar'],
    ['staff', isOwner ? 'Hodimlar' : 'Öqituvçilar'], ['apps', `Arizalar${pendingApps.length ? ` (${pendingApps.length})` : ''}`], ...(isOwner ? [['logs', 'Faoliyat jurnali']] : [])]
  const del = (r) => { if (!r.ok) alert(r.error) }

  return (
    <main className="container admin">
      <div className="admin-head">
        <div>
          <h2>Admin panel</h2>
          <p className="muted">{isOwner ? 'Platforma egasi' : 'Admin'}: {fullName(staffer)}</p>
        </div>
        <div className="admin-actions">
          <Link to="/ustoz" className="btn ghost">Vazifalar{pending ? ` (${pending})` : ''}</Link>
          <button className="btn solid" onClick={() => { statsReport(d, staffer); A.log('Statistika hisobotini yükladi') }}><Icon name="download" size={16} /> Hisobot (CSV)</button>
          {isOwner && <button className="btn ghost" onClick={A.seedDemo}>Demo ma'lumot</button>}
          {isOwner && <button className="btn ghost danger" onClick={() => confirm("Barça foydalanuvçi, sotuv va baholar öçiriladi. Davom etasizmi?") && A.clearData()}>Tozalaş</button>}
        </div>
      </div>

      <div className="kpis">
        <div className="card kpi"><small>Röyxatdan ötganlar</small><b>{users.length}</b></div>
        <div className="card kpi"><small>Sotuvlar soni</small><b>{orders.length}</b></div>
        <div className="card kpi"><small>Jami tüşüm</small><b>{money(revenue)}</b></div>
        <div className="card kpi"><small>Faol dostuplar</small><b>{active}</b></div>
        <div className="card kpi"><small>Xarid qilganlar</small><b>{buyers}</b></div>
        <div className="card kpi"><small>Örtaça yoş</small><b>{avgAge || '—'}</b></div>
        <div className="card kpi"><small>{BRAND} bahosi</small><b>{pr.avg ? <><Icon name="star" size={16} fill="currentColor" className="gold" /> {pr.avg.toFixed(1)}</> : '—'}</b></div>
        <div className="card kpi"><small>Tekşirilmagan vazifa</small><b>{pending}</b></div>
        <div className="card kpi"><small>Kütilayotgan arizalar</small><b>{pendingApps.length}</b></div>
      </div>

      <div className="tabs">
        {TABS.map(([k, t]) => <button key={k} className={'filter' + (tab === k ? ' active' : '')} onClick={() => { setTab(k); setQ('') }}>{t}</button>)}
      </div>

      {tab === 'umumiy' && (
        <div className="admin-grid">
          <div className="card"><h3>Kurslar böyiça tüşüm</h3>
            <Bars rows={byCourse.map((c) => ({ k: c.title.split(/[:(]/)[0], v: c.rev, label: money(c.rev) }))} /></div>
          <div className="card"><h3>Sönggi 7 kun</h3>
            <div className="vbars">
              {days.map((x) => (
                <div key={x.k} className="vcol">
                  <div className="vpair">
                    <i className="u" style={{ height: `${(x.users / maxDay) * 100}%` }} title={`Röyxat: ${x.users}`} />
                    <i className="s" style={{ height: `${(x.sales / maxDay) * 100}%` }} title={`Sotuv: ${x.sales}`} />
                  </div>
                  <small>{x.k}</small>
                </div>
              ))}
            </div>
            <small className="muted"><span className="dot u" /> Röyxatdan ötiş &nbsp; <span className="dot s" /> Sotuv</small>
          </div>
          <div className="card"><h3>Kurslar bahosi</h3>
            <Bars rows={byCourse.map((c) => ({ k: c.title.split(/[:(]/)[0], v: c.rating.avg, label: c.rating.n ? <><Icon name="star" size={13} fill="currentColor" className="gold" /> {c.rating.avg.toFixed(1)} ({c.rating.n})</> : '—' }))} /></div>
          <div className="card"><h3>Yönalişlar böyiça sotuv</h3><Bars rows={cats} /></div>
          <div className="card"><h3>Yoş taqsimoti</h3><Bars rows={ages} /></div>
        </div>
      )}

      {tab === 'users' && (
        <div className="card">
          <input className="tsearch" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ID, ism yoki aloqa böyiça qidiriş…" />
          <div className="table-wrap"><table>
            <thead><tr><th>ID</th><th>F.I.O</th><th>Yoş</th><th>Aloqa</th><th>Röyxatdan ötgan</th><th>Kurslari</th><th>Sarflagan</th><th>Ball</th><th></th></tr></thead>
            <tbody>{userRows.map((u) => {
              const os = orders.filter((o) => o.userId === u.id)
              return (
                <tr key={u.id}>
                  <td>{u.id}</td><td><PersonLink p={u} /></td><td>{u.age}</td><td>{u.contact}</td><td>{fmtDate(u.createdAt)}</td>
                  <td className="wrap">{os.length ? os.map((o) => <span key={o.id} className="tag mini">{cname(o.courseId).split(/[:(]/)[0]}</span>) : <span className="muted">—</span>}</td>
                  <td>{money(os.reduce((s, o) => s + o.price, 0))}</td><td>{A.userScore(u.id)}</td>
                  <td><button className="btn ghost sm" onClick={() => { userReport(d, u, staffer); A.log('Foydalanuvçi hisobotini yükladi', `${u.id} ${fullName(u)}`) }}><Icon name="download" size={16} /> Hisobot</button></td>
                </tr>)
            })}</tbody></table>
            {!userRows.length && <div className="empty">Foydalanuvçi topilmadi</div>}
          </div>
        </div>
      )}

      {tab === 'courses' && (
        <div className="card">
          <div className="tbar"><button className="btn solid" onClick={() => setModal({ type: 'course' })}><Icon name="plus" size={16} /> Yangi kurs</button></div>
          <div className="table-wrap"><table>
            <thead><tr><th>Kurs</th><th>Yönaliş</th><th>Öqituvçi</th><th>Narx</th><th>Sotuv</th><th>Tüşüm</th><th>Baho</th><th></th></tr></thead>
            <tbody>{byCourse.map((c) => (
              <tr key={c.id}>
                <td className="wrap"><Link to={`/kurs/${c.id}`} className="acc">{c.title}</Link></td><td>{c.category}</td><td>{sname(c.teacherId)}</td><td>{money(c.price)}</td>
                <td>{c.sales}</td><td>{money(c.rev)}</td><td>{c.rating.n ? <><Icon name="star" size={13} fill="currentColor" className="gold" /> {c.rating.avg.toFixed(1)}</> : '—'}</td>
                <td className="acts">
                  <button className="btn ghost sm" onClick={() => setModal({ type: 'course', item: courses.find((x) => x.id === c.id) })}>Tahrirlaş</button>
                  <button className="btn ghost sm danger" onClick={() => confirm(`«${c.title}» kursi öçirilsinmi?`) && del(A.deleteCourse(c.id))}>Öçiriş</button>
                </td>
              </tr>))}</tbody></table></div>
        </div>
      )}

      {tab === 'promos' && (
        <div className="card">
          <div className="tbar"><button className="btn solid" onClick={() => setModal({ type: 'promo' })}><Icon name="plus" size={16} /> Yangi promokod</button></div>
          <div className="table-wrap"><table>
            <thead><tr><th>Kod</th><th>Çegirma</th><th>Işlatilgan</th><th>Kurs</th><th>Muddati</th><th>Holat</th><th>Yaratgan</th><th></th></tr></thead>
            <tbody>{promos.map((p) => {
              const used = orders.filter((o) => o.promo === p.code).length
              const dead = (p.expiresAt && p.expiresAt < now) || (p.maxUses > 0 && used >= p.maxUses)
              return (
                <tr key={p.code}>
                  <td><b>{p.code}</b>{p.onePerUser && <small className="muted"> • 1 marta/kişi</small>}</td>
                  <td>{p.type === 'percent' ? `${p.value}%` : money(p.value)}</td>
                  <td>{used} / {p.maxUses || '∞'}</td>
                  <td className="wrap">{p.courseId ? cname(p.courseId) : 'Barçasi'}</td>
                  <td>{p.expiresAt ? fmtDate(p.expiresAt) : '—'}</td>
                  <td><span className={'badge ' + (p.active && !dead ? 'own' : 'off')}>{!p.active ? 'NOFAOL' : dead ? 'TUGAGAN' : 'FAOL'}</span></td>
                  <td>{sname(p.createdBy)}</td>
                  <td className="acts">
                    <button className="btn ghost sm" onClick={() => setModal({ type: 'promo', item: p })}>Tahrirlaş</button>
                    <button className="btn ghost sm danger" onClick={() => confirm(`${p.code} öçirilsinmi?`) && A.deletePromo(p.code)}>Öçiriş</button>
                  </td>
                </tr>)
            })}</tbody></table></div>
        </div>
      )}

      {tab === 'sales' && (
        <div className="card">
          <p className="muted">Tölovlar xavfsizlik uçun faqat körişga möljallangan: qöşiş, tahrirlaş va öçiriş yöq.</p>
          <div className="table-wrap"><table>
            <thead><tr><th>ID</th><th>Sana</th><th>Foydalanuvçi</th><th>Kurs</th><th>Promokod</th><th>Çegirma</th><th>Tölangan</th><th>Muddati</th></tr></thead>
            <tbody>{[...orders].reverse().map((o) => (
              <tr key={o.id}><td>{o.id}</td><td>{fmtDate(o.date)}</td><td><PersonLink id={o.userId} /></td><td className="wrap">{cname(o.courseId)}</td><td>{o.promo || '—'}</td>
                <td>{o.discount ? money(o.discount) : '—'}</td><td>{money(o.price)}</td>
                <td>{o.expiresAt > now ? fmtDate(o.expiresAt) : <span className="error-text">tugagan</span>}</td></tr>))}</tbody></table>
            {!orders.length && <div className="empty">Hali sotuv yöq</div>}</div>
        </div>
      )}

      {tab === 'staff' && (
        <div className="card">
          <div className="tbar">
            <button className="btn solid" onClick={() => setModal({ type: 'staff' })}><Icon name="plus" size={16} /> {isOwner ? 'Hodim qöşiş' : 'Öqituvçi qöşiş'}</button>
            {isOwner && <button className="btn ghost" onClick={() => { staffReport(d, staffer); A.log('Hodimlar hisobotini yükladi') }}><Icon name="download" size={16} /> Hodimlar hisoboti</button>}
          </div>
          <div className="table-wrap"><table>
            <thead><tr><th>ID</th><th>F.I.O</th><th>Lavozim</th><th>Holat</th><th>Login</th><th>Tajriba</th><th>Kurslar</th><th>Qöşilgan</th><th>Kim qöşgan</th>{isOwner && <th></th>}</tr></thead>
            <tbody>{staffRows.map((s) => (
              <tr key={s.id}><td>{s.id}</td><td>{fullName(s)}</td><td>{ROLE_LABEL[s.role]}</td><td><span className={'badge ' + ((s.status || 'active') === 'active' ? 'own' : 'off')}>{{ active: 'FAOL', pending: 'KÜTILMOQDA', rejected: 'RAD ETILGAN' }[s.status || 'active']}</span></td><td>{s.login}</td><td>{s.experience || '—'}</td>
                <td>{courses.filter((c) => c.teacherId === s.id).length}</td><td>{fmtDate(s.createdAt)}</td><td>{s.createdBy === s.id ? 'Ariza orqali' : sname(s.createdBy)}</td>
                {isOwner && <td>{s.role !== 'owner' && <button className="btn ghost sm danger" onClick={() => confirm(`${fullName(s)} öçirilsinmi?`) && del(A.deleteStaff(s.id))}>Öçiriş</button>}</td>}
              </tr>))}</tbody></table></div>
        </div>
      )}

      {tab === 'apps' && (
        <div className="card">
          <p className="muted">Röyxatdan ötgan öqituvçi va admin arizalari. Tasdiqlanmaguça ular tizimga kira olmaydi.{!isOwner && ' Admin arizalarini faqat platforma egasi tasdiqlaydi.'}</p>
          <div className="table-wrap"><table>
            <thead><tr><th>ID</th><th>F.I.O</th><th>Lavozim</th><th>Aloqa</th><th>Yoş</th><th>Tajriba</th><th>Ariza sanasi</th><th></th></tr></thead>
            <tbody>{pendingApps.map((s) => (
              <tr key={s.id}><td>{s.id}</td><td>{fullName(s)}</td><td>{ROLE_LABEL[s.role]}</td><td>{s.contact || s.login}</td><td>{s.age || '—'}</td><td className="wrap">{s.experience || '—'}</td><td>{fmtDateTime(s.createdAt)}</td>
                <td className="acts">
                  <button className="btn accent sm" onClick={() => del(A.reviewApplication(s.id, true))}><Icon name="check" size={14} /> Tasdiqlaş</button>
                  <button className="btn ghost sm danger" onClick={() => confirm(`${fullName(s)} arizasi rad etilsinmi?`) && del(A.reviewApplication(s.id, false))}><Icon name="x" size={14} /> Rad etiş</button>
                </td></tr>))}</tbody></table>
            {!pendingApps.length && <div className="empty">Yangi ariza yöq.</div>}</div>
        </div>
      )}

      {tab === 'logs' && isOwner && (
        <div className="card">
          <div className="tbar">
            <select value={actor} onChange={(e) => setActor(e.target.value)}>
              <option value="">Barça hodimlar</option>
              {staff.filter((s) => s.role !== 'teacher' || logs.some((l) => l.actorId === s.id)).map((s) => <option key={s.id} value={s.id}>{fullName(s)} ({ROLE_LABEL[s.role]})</option>)}
            </select>
            <input className="tsearch" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Amal yoki tafsilot böyiça qidiriş…" />
            <button className="btn ghost" onClick={() => { logsReport(d, staffer); A.log('Faoliyat jurnalini yükladi') }}><Icon name="download" size={16} /> Jurnal (CSV)</button>
          </div>
          <div className="table-wrap"><table>
            <thead><tr><th>Vaqt</th><th>Hodim</th><th>Lavozim</th><th>Amal</th><th>Tafsilot</th></tr></thead>
            <tbody>{logRows.map((l) => (
              <tr key={l.id}><td>{fmtDateTime(l.at)}</td><td>{l.actorName}</td><td>{ROLE_LABEL[l.role]}</td><td><b>{l.action}</b></td><td className="wrap">{l.details || '—'}</td></tr>))}</tbody></table>
            {!logRows.length && <div className="empty">Jurnal böş</div>}</div>
        </div>
      )}

      {modal?.type === 'course' && <CourseModal course={modal.item} onClose={() => setModal(null)} />}
      {modal?.type === 'promo' && <PromoModal promo={modal.item} onClose={() => setModal(null)} />}
      {modal?.type === 'staff' && <StaffModal onClose={() => setModal(null)} />}
    </main>
  )
}
