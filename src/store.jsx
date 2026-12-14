import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { SEED_COURSES, SEED_STAFF, SEED_PROMOS, SEED_TASKS, OWNER, YEAR_MS, fullName, ROLE_LABEL, dayKey, periodSum } from './data.js'
import { activeDayKeys, streakInfo } from './achievements.js'
import { removeFile } from './files.js'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

const read = (k, d) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d }
}
function useStored(key, init) {
  const [v, setV] = useState(() => read(key, init))
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* xotira tölgan bölişi mümkin */ }
  }, [key, v])
  return [v, setV]
}
const pad = (n) => String(n).padStart(4, '0')
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
const normContact = (s) => s.trim().toLowerCase().replace(/[\s()-]/g, '')
const NO = { ok: false, error: 'Bu amal uçun ruxsat yöq' }

export function AppProvider({ children }) {
  const [theme, setTheme] = useStored('tz_theme', 'dark')
  const [users, setUsers] = useStored('tz_users', [])
  const [staff, setStaff] = useStored('tz_staff', SEED_STAFF)
  const [courses, setCourses] = useStored('tz_courses', SEED_COURSES)
  const [promos, setPromos] = useStored('tz_promos', SEED_PROMOS)
  const [tasks, setTasks] = useStored('tz_tasks', SEED_TASKS)
  const [subs, setSubs] = useStored('tz_subs', [])
  const [reviews, setReviews] = useStored('tz_reviews', [])
  const [pReviews, setPReviews] = useStored('tz_previews', [])
  const [orders, setOrders] = useStored('tz_orders', [])
  const [progress, setProgress] = useStored('tz_progress', {})
  const [logs, setLogs] = useStored('tz_logs', [])
  const [activity, setActivity] = useStored('tz_activity', [])
  const [usage, setUsage] = useStored('tz_usage', {})
  const [certs, setCerts] = useStored('tz_certs', [])
  const [session, setSession] = useStored('tz_session2', null)

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  // Platforma egasi hamişa mavjud bölişi kerak
  useEffect(() => { if (!staff.some((s) => s.id === OWNER.id)) setStaff([OWNER, ...staff]) }, [staff, setStaff])

  const staffer = session?.kind === 'staff' ? staff.find((s) => s.id === session.id) || null : null
  const user = session?.kind === 'user' ? users.find((u) => u.id === session.id) || null : null
  const me = staffer || user
  const role = staffer ? staffer.role : user ? 'student' : null
  const isOwner = role === 'owner'
  const isManager = role === 'owner' || role === 'admin'
  const isTeacher = role === 'teacher'
  const isStaff = !!staffer

  // ---------- Platformada sarflangan vaqt (har 15 soniyada, sahifa oçiq va faol bölsa) ----------
  const lastTouch = useRef(Date.now())
  useEffect(() => {
    const bump = () => { lastTouch.current = Date.now() }
    const evs = ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove']
    evs.forEach((e) => window.addEventListener(e, bump, { passive: true }))
    return () => evs.forEach((e) => window.removeEventListener(e, bump))
  }, [])
  const meId = user?.id
  useEffect(() => {
    if (!meId) return undefined
    const t = setInterval(() => {
      if (document.visibilityState !== 'visible' || Date.now() - lastTouch.current > 5 * 60000) return
      const k = dayKey()
      setUsage((u) => ({ ...u, [meId]: { ...(u[meId] || {}), [k]: ((u[meId] || {})[k] || 0) + 15 } }))
    }, 15000)
    return () => clearInterval(t)
  }, [meId, setUsage])

  // Kursning barça darslari körilsa — sertifikat beriladi (eski belgilangan darslar uçun ham)
  useEffect(() => {
    if (!user) return
    const add = []
    courses.forEach((c) => {
      const done = progress[`${user.id}:${c.id}`] || []
      if (c.lessons.length && c.lessons.every((_, i) => done.includes(i)) && !certs.some((x) => x.userId === user.id && x.courseId === c.id)) {
        const last = activity.filter((a) => a.u === user.id && a.c === c.id).reduce((m, a) => Math.max(m, a.t), 0)
        add.push({ id: 'CERT-' + Date.now().toString(36).toUpperCase() + add.length, userId: user.id, courseId: c.id, at: last || Date.now() })
      }
    })
    if (add.length) setCerts((cs) => [...cs, ...add.filter((n) => !cs.some((x) => x.userId === n.userId && x.courseId === n.courseId))])
  }, [user, progress, courses, certs, activity, setCerts])

  // ---------- Faoliyat jurnali ----------
  const addLog = (actor, action, details = '') =>
    setLogs((l) => [...l.slice(-1999), { id: uid('L'), at: Date.now(), actorId: actor.id, actorName: fullName(actor), role: actor.role, action, details }])
  const log = (action, details) => { if (staffer) addLog(staffer, action, details) }

  // ---------- Auth ----------
  const nextStaffId = (role) => {
    const prefix = role === 'admin' ? 'ADM' : 'TCH'
    const n = Math.max(0, ...staff.filter((s) => s.id.startsWith(prefix)).map((s) => Number(s.id.split('-')[1]))) + 1
    return `${prefix}-${String(n).padStart(3, '0')}`
  }

  // role: student | teacher | admin. Öqituvçi va admin arizasi tasdiqlanmaguça kira olmaydi.
  function register(f) {
    const role = f.role || 'student'
    const firstName = f.firstName.trim(), lastName = f.lastName.trim(), age = Number(f.age)
    const contact = normContact(f.contact)
    const isEmail = /^\S+@\S+\.\S+$/.test(contact)
    const isPhone = /^\+?\d{9,13}$/.test(contact)
    if (!firstName || !lastName) return { ok: false, error: 'Ism va familiyani kiriting' }
    const minAge = role === 'student' ? 7 : 16
    if (!age || age < minAge || age > 99) return { ok: false, error: `Yoşni töğri kiriting (${minAge}–99)` }
    if (!isEmail && !isPhone) return { ok: false, error: "Telefon raqam yoki email notöğri" }
    if (f.password.length < 6) return { ok: false, error: 'Parol kamida 6 ta belgi bölişi kerak' }
    if (users.some((u) => u.contact === contact) || staff.some((s) => normContact(s.login) === contact)) return { ok: false, error: 'Bu telefon/email allaqaçon röyxatdan ötgan' }
    if (role === 'student') {
      const u = { id: 'U-' + pad(users.length + 1), firstName, lastName, age, contact, password: f.password, bio: '', avatar: '', createdAt: Date.now() }
      setUsers([...users, u])
      setSession({ kind: 'user', id: u.id })
      return { ok: true, role: 'student' }
    }
    if (role !== 'teacher' && role !== 'admin') return NO
    const id = nextStaffId(role)
    const rec = { id, role, firstName, lastName, age, contact, login: contact, password: f.password, experience: role === 'teacher' ? (f.experience || '').trim() : '',
      bio: '', avatar: '', status: 'pending', createdAt: Date.now(), createdBy: id }
    setStaff([...staff, rec])
    addLog(rec, 'Röyxatdan ötdi (tasdiq kütilmoqda)', ROLE_LABEL[role])
    return { ok: true, role, pending: true }
  }

  // expect: student | teacher | admin — kirişdagi bölim; hisob turi mos kelmasa xato beriladi
  function login(identifier, password, expect) {
    const idf = normContact(identifier)
    const s = staff.find((x) => normContact(x.login) === idf && x.password === password)
    const u = !s && users.find((x) => x.contact === idf && x.password === password)
    if (!s && !u) return { ok: false, error: 'Login yoki parol xato' }
    const kind = s ? (s.role === 'owner' ? 'admin' : s.role) : 'student'
    if (expect && expect !== kind) {
      const where = { student: 'Öquvçi', teacher: 'Öqituvçi', admin: 'Admin' }[kind]
      return { ok: false, error: `Bu hisob «${where}» hisobi. «${where}» bölimidan kiring.` }
    }
    if (s) {
      const st = s.status || 'active'
      if (st === 'pending') return { ok: false, error: "Arizangiz hali körib çiqilmoqda. Admin yoki egasi tasdiqlagandan keyin kira olasiz." }
      if (st === 'rejected') return { ok: false, error: 'Arizangiz rad etilgan.' }
      setSession({ kind: 'staff', id: s.id })
      addLog(s, 'Tizimga kirdi')
      return { ok: true, role: s.role }
    }
    setSession({ kind: 'user', id: u.id })
    return { ok: true, role: 'student' }
  }
  function logout() { log('Tizimdan çiqdi'); setSession(null) }

  // Arizani tasdiqlaş / rad etiş. Admin faqat öqituvçi arizalarini, egasi hammasini köradi.
  function reviewApplication(id, approve) {
    const a = staff.find((x) => x.id === id)
    if (!a || (a.status || 'active') !== 'pending') return { ok: false, error: 'Ariza topilmadi' }
    if (!(isOwner || (isManager && a.role === 'teacher'))) return NO
    setStaff(staff.map((x) => (x.id === id ? { ...x, status: approve ? 'active' : 'rejected', reviewedBy: staffer.id, reviewedAt: Date.now() } : x)))
    log(approve ? 'Arizani tasdiqladi' : 'Arizani rad etdi', `${fullName(a)} (${ROLE_LABEL[a.role]})`)
    return { ok: true }
  }
  const pendingApps = isManager ? staff.filter((x) => (x.status || 'active') === 'pending' && (isOwner || x.role === 'teacher')) : []

  // ---------- Profil ----------
  function updateProfile(patch) {
    if (staffer) setStaff(staff.map((s) => (s.id === staffer.id ? { ...s, ...patch } : s)))
    else if (user) setUsers(users.map((u) => (u.id === user.id ? { ...u, ...patch } : u)))
    return { ok: true }
  }
  function changePassword(oldP, newP) {
    if (!me || me.password !== oldP) return { ok: false, error: 'Joriy parol xato' }
    if (newP.length < 6) return { ok: false, error: 'Yangi parol kamida 6 ta belgi bölişi kerak' }
    updateProfile({ password: newP })
    log('Parolini özgartirdi')
    return { ok: true }
  }

  // ---------- Dostup, reyting, ball ----------
  const myOrders = user ? orders.filter((o) => o.userId === user.id) : []
  const courseById = (id) => courses.find((c) => c.id === id)
  const teacherOf = (c) => staff.find((s) => s.id === c?.teacherId)
  const hasAccess = (courseId) => {
    if (isManager) return true
    if (isTeacher) return courseById(courseId)?.teacherId === staffer.id
    return !!user && orders.some((o) => o.userId === user.id && o.courseId === courseId && o.expiresAt > Date.now())
  }
  const avgOf = (rs) => ({ avg: rs.length ? rs.reduce((s, r) => s + r.stars, 0) / rs.length : 0, n: rs.length })
  const courseRating = (courseId) => avgOf(reviews.filter((r) => r.courseId === courseId))
  const teacherRating = (tid) => avgOf(reviews.filter((r) => courseById(r.courseId)?.teacherId === tid))
  const platformRating = () => avgOf(pReviews)
  const courseStudents = (courseId) => new Set(orders.filter((o) => o.courseId === courseId).map((o) => o.userId)).size
  const userScore = (userId, courseId) =>
    subs.filter((s) => s.userId === userId && s.score != null && (!courseId || s.courseId === courseId)).reduce((a, s) => a + s.score, 0)
  const leaderboard = (courseId) =>
    users
      .filter((u) => orders.some((o) => o.userId === u.id && (!courseId || o.courseId === courseId)))
      .map((u) => ({ user: u, score: userScore(u.id, courseId), done: subs.filter((s) => s.userId === u.id && s.score != null && (!courseId || s.courseId === courseId)).length }))
      .sort((a, b) => b.score - a.score || b.done - a.done || a.user.createdAt - b.user.createdAt)

  // ---------- Vaqt va seriya ----------
  const usageSeconds = (userId, period) => periodSum(usage[userId], period)
  const streakOf = (userId) => streakInfo(activeDayKeys(userId, usage, activity))

  // ---------- Promokod va xarid ----------
  function checkPromo(code, courseId) {
    const c = code.trim().toUpperCase()
    if (!c) return { ok: false, error: 'Promokodni kiriting' }
    const p = promos.find((x) => x.code === c)
    const course = courseById(courseId)
    if (!p || !course) return { ok: false, error: 'Bunday promokod topilmadi' }
    if (!p.active) return { ok: false, error: 'Bu promokod faol emas' }
    if (p.expiresAt && p.expiresAt < Date.now()) return { ok: false, error: 'Promokod muddati tugagan' }
    const used = orders.filter((o) => o.promo === c)
    if (p.maxUses > 0 && used.length >= p.maxUses) return { ok: false, error: 'Promokod limiti tugagan' }
    if (p.courseId && p.courseId !== courseId) return { ok: false, error: 'Bu promokod boşqa kurs uçun' }
    if (p.onePerUser && user && used.some((o) => o.userId === user.id)) return { ok: false, error: 'Siz bu promokoddan allaqaçon foydalangansiz' }
    const raw = p.type === 'percent' ? Math.round((course.price * p.value) / 100) : p.value
    const discount = Math.min(course.price, raw)
    return { ok: true, promo: p, discount, total: course.price - discount }
  }

  function buy(courseId, promoCode) {
    const course = courseById(courseId)
    if (!user || !course) return { ok: false, error: 'Avval tizimga kiring' }
    if (hasAccess(courseId)) return { ok: false, error: 'Bu kurs sizda allaqaçon faol' }
    let promo = null, discount = 0
    if (promoCode) {
      const r = checkPromo(promoCode, courseId)
      if (!r.ok) return r
      promo = r.promo.code; discount = r.discount
    }
    const now = Date.now()
    setOrders([...orders, {
      id: 'O-' + pad(orders.length + 1), userId: user.id, courseId, original: course.price,
      discount, price: course.price - discount, promo, date: now, expiresAt: now + YEAR_MS,
    }])
    return { ok: true }
  }

  function toggleDone(courseId, idx) {
    if (!user) return
    const key = `${user.id}:${courseId}`
    const cur = progress[key] || []
    const has = cur.includes(idx)
    const next = has ? cur.filter((i) => i !== idx) : [...cur, idx]
    setProgress({ ...progress, [key]: next })
    if (has) return
    const now = Date.now()
    setActivity((a) => [...a.slice(-4999), { u: user.id, t: now, c: courseId, i: idx }])
  }

  // ---------- Baholar ----------
  function rateCourse(courseId, stars, text) {
    if (!user || !orders.some((o) => o.userId === user.id && o.courseId === courseId)) return { ok: false, error: 'Faqat kursni sotib olganlar baho bera oladi' }
    if (!stars) return { ok: false, error: 'Yulduzçani tanlang' }
    const r = { id: uid('R'), courseId, userId: user.id, stars, text: text.trim(), at: Date.now() }
    setReviews([...reviews.filter((x) => !(x.userId === user.id && x.courseId === courseId)), r])
    return { ok: true }
  }
  function ratePlatform(stars, text) {
    if (!user) return { ok: false, error: 'Baho berişdan oldin tizimga kiring' }
    if (!stars) return { ok: false, error: 'Yulduzçani tanlang' }
    setPReviews([...pReviews.filter((x) => x.userId !== user.id), { id: uid('P'), userId: user.id, stars, text: text.trim(), at: Date.now() }])
    return { ok: true }
  }

  // ---------- Kurslar (admin / owner) ----------
  function saveCourse(c) {
    if (!isManager) return NO
    const isNew = !courses.some((x) => x.id === c.id)
    setCourses(isNew ? [...courses, c] : courses.map((x) => (x.id === c.id ? c : x)))
    log(isNew ? 'Kurs qöşdi' : 'Kursni yangiladi', c.title)
    return { ok: true }
  }
  function deleteCourse(id) {
    if (!isManager) return NO
    const c = courseById(id)
    const act = orders.filter((o) => o.courseId === id && o.expiresAt > Date.now()).length
    if (act) return { ok: false, error: `Bu kursda ${act} ta faol dostup bor, shuning uçun öçirib bölmaydi.` }
    setCourses(courses.filter((x) => x.id !== id))
    subs.filter((x) => x.courseId === id).forEach((x) => (x.files || []).forEach((f) => removeFile(f.id)))
    setTasks(tasks.filter((t) => t.courseId !== id))
    setSubs(subs.filter((s) => s.courseId !== id))
    log("Kursni öçirdi", c?.title)
    return { ok: true }
  }

  // ---------- Promokodlar (admin / owner) ----------
  function savePromo(p, isNew) {
    if (!isManager) return NO
    if (isNew && promos.some((x) => x.code === p.code)) return { ok: false, error: 'Bunday kod allaqaçon mavjud' }
    setPromos(isNew ? [...promos, { ...p, createdBy: staffer.id, createdAt: Date.now() }] : promos.map((x) => (x.code === p.code ? { ...x, ...p } : x)))
    log(isNew ? 'Promokod yaratdi' : 'Promokodni yangiladi', p.code)
    return { ok: true }
  }
  function deletePromo(code) {
    if (!isManager) return NO
    setPromos(promos.filter((p) => p.code !== code))
    log("Promokodni öçirdi", code)
    return { ok: true }
  }

  // ---------- Hodimlar ----------
  function addStaff(f) {
    const allowed = isOwner ? ['admin', 'teacher'] : isManager ? ['teacher'] : []
    if (!allowed.includes(f.role)) return NO
    const firstName = f.firstName.trim(), lastName = f.lastName.trim(), login = f.login.trim()
    if (!firstName || !lastName) return { ok: false, error: 'Ism va familiyani kiriting' }
    if (login.length < 3) return { ok: false, error: 'Login kamida 3 ta belgi' }
    if (f.password.length < 6) return { ok: false, error: 'Parol kamida 6 ta belgi' }
    if (staff.some((s) => s.login.toLowerCase() === login.toLowerCase())) return { ok: false, error: 'Bu login band' }
    setStaff([...staff, { id: nextStaffId(f.role), role: f.role, status: 'active', firstName, lastName, login, password: f.password,
      experience: f.experience?.trim() || '', bio: f.bio?.trim() || '', avatar: '', createdAt: Date.now(), createdBy: staffer.id }])
    log(f.role === 'admin' ? 'Admin qöşdi' : 'Öqituvçi qöşdi', `${firstName} ${lastName}`)
    return { ok: true }
  }
  function deleteStaff(id) {
    if (!isOwner) return NO
    const s = staff.find((x) => x.id === id)
    if (!s || s.role === 'owner' || s.id === staffer.id) return { ok: false, error: "Bu hodimni öçirib bölmaydi" }
    const cs = courses.filter((c) => c.teacherId === id).length
    if (cs) return { ok: false, error: `Bu öqituvçida ${cs} ta kurs bor. Avval kurslarni boşqa öqituvçiga biriktiring.` }
    setStaff(staff.filter((x) => x.id !== id))
    log("Hodimni öçirdi", fullName(s))
    return { ok: true }
  }

  // ---------- Vazifalar ----------
  const canManageCourse = (courseId) => isManager || (isTeacher && courseById(courseId)?.teacherId === staffer.id)
  function saveTask(t) {
    if (!canManageCourse(t.courseId)) return NO
    const isNew = !tasks.some((x) => x.id === t.id)
    setTasks(isNew ? [...tasks, t] : tasks.map((x) => (x.id === t.id ? t : x)))
    log(isNew ? 'Vazifa qöşdi' : 'Vazifani yangiladi', t.title)
    return { ok: true }
  }
  function deleteTask(id) {
    const t = tasks.find((x) => x.id === id)
    if (!t || !canManageCourse(t.courseId)) return NO
    subs.filter((x) => x.taskId === id).forEach((x) => (x.files || []).forEach((f) => removeFile(f.id)))
    setTasks(tasks.filter((x) => x.id !== id))
    setSubs(subs.filter((s) => s.taskId !== id))
    log("Vazifani öçirdi", t.title)
    return { ok: true }
  }
  function submitTask(taskId, text, link, files = []) {
    const t = tasks.find((x) => x.id === taskId)
    if (!user || !t || !hasAccess(t.courseId)) return { ok: false, error: 'Vazifani yuborişga dostup yöq' }
    if (!text.trim() && !link.trim() && !files.length) return { ok: false, error: 'Javob, link yoki fayl kiriting' }
    const old = subs.find((x) => x.taskId === taskId && x.userId === user.id)
    if (old && old.score != null) return { ok: false, error: 'Tekşirilgan vazifani qayta yuborib bölmaydi' }
    const s = { id: old?.id || uid('S'), taskId, courseId: t.courseId, userId: user.id, text: text.trim(), link: link.trim(), files, at: Date.now(), score: null, comment: '', gradedBy: null, gradedAt: null }
    ;(old?.files || []).filter((f) => !files.some((n) => n.id === f.id)).forEach((f) => removeFile(f.id))
    setSubs(old ? subs.map((x) => (x.id === old.id ? s : x)) : [...subs, s])
    return { ok: true }
  }
  function gradeSub(subId, score, comment) {
    const s = subs.find((x) => x.id === subId)
    const t = tasks.find((x) => x.id === s?.taskId)
    if (!s || !t || !canManageCourse(s.courseId)) return NO
    const n = Number(score)
    if (score === '' || Number.isNaN(n) || n < 0 || n > t.maxScore) return { ok: false, error: `Ball 0 dan ${t.maxScore} gaça bölişi kerak` }
    setSubs(subs.map((x) => (x.id === subId ? { ...x, score: n, comment: comment.trim(), gradedBy: fullName(staffer), gradedAt: Date.now() } : x)))
    const st = users.find((u) => u.id === s.userId)
    log('Ball qöydi', `${fullName(st)} — ${t.title}: ${n}/${t.maxScore}`)
    return { ok: true }
  }

  // ---------- Demo ma'lumot (faqat owner/admin) ----------
  function seedDemo() {
    if (!isManager) return
    const names = [['Aziz','Karimov'],['Malika','Yusupova'],['Sardor','Ergaşev'],['Dilnoza','Rahimova'],['Javohir','Tursunov'],['Zilola','Hamidova'],['Bekzod','Aliyev'],['Nigora','Saidova'],['Otabek','Umarov'],['Sevinç','Qodirova']]
    const now = Date.now(), base = users.length
    const us = names.map(([firstName, lastName], i) => ({
      id: 'U-' + pad(base + i + 1), firstName, lastName, age: 16 + ((i * 7) % 22), bio: '', avatar: '',
      contact: `demo${base + i + 1}@mail.uz`, password: '123456', createdAt: now - i * 0.8 * 86400000,
    }))
    const os = [], ss = [], rs = []
    const priceOf = (c, promo) => (promo ? Math.round(c.price * 0.9) : c.price)
    us.forEach((u, i) => {
      const picks = i % 3 === 0 ? [i % courses.length] : [i % courses.length, (i * 3 + 1) % courses.length]
      picks.forEach((ci, j) => {
        const c = courses[ci]
        if (!c) return
        const promo = i % 4 === 0 ? 'TEACH10' : null, date = u.createdAt + 3600000, price = priceOf(c, promo)
        os.push({ id: 'O-' + pad(orders.length + os.length + 1), userId: u.id, courseId: c.id, original: c.price, discount: c.price - price, price, promo, date, expiresAt: date + YEAR_MS })
        rs.push({ id: uid('R') + i + j, courseId: c.id, userId: u.id, stars: 3 + ((i + j) % 3), text: ['Juda foydali kurs!', 'Tuşuntirişlar aniq va tuşunarli.', 'Amaliyot köp, tavsiya qilaman.'][(i + j) % 3], at: date + 86400000 })
        const t = tasks.find((x) => x.courseId === c.id)
        if (t) ss.push({ id: uid('S') + i + j, taskId: t.id, courseId: c.id, userId: u.id, text: 'Vazifa bajarildi.', link: '', at: date + 2 * 86400000,
          score: (i + j) % 4 === 3 ? null : 60 + ((i * 9 + j * 13) % 41), comment: 'Yaxşi işlangan.', gradedBy: 'Demo', gradedAt: date + 3 * 86400000 })
      })
    })
    const usg = {}
    us.forEach((u, i) => { usg[u.id] = {}; for (let d = 0; d < 45; d++) { if ((d + i * 3) % (4 + (i % 3)) === 0 && d > 2 + (i % 4)) continue; const dt = new Date(now - d * 86400000); usg[u.id][dayKey(dt)] = 300 + ((d * 97 + i * 211) % 3000) } })
    setUsage((p) => ({ ...p, ...usg }))
    setUsers([...users, ...us]); setOrders([...orders, ...os]); setSubs([...subs, ...ss]); setReviews([...reviews, ...rs])
    setPReviews([...pReviews, ...us.slice(0, 6).map((u, i) => ({ id: uid('P') + i, userId: u.id, stars: 4 + (i % 2), text: 'Qulay platforma.', at: now - i * 3600000 }))])
    log("Demo ma'lumot qöşdi")
  }
  function clearData() {
    if (!isOwner) return
    setUsers([]); setOrders([]); setProgress({}); setActivity([]); setUsage({}); setCerts([]); setSubs([]); setReviews([]); setPReviews([])
    log("Foydalanuvçi ma'lumotlarini tozaladi")
  }

  return (
    <Ctx.Provider value={{
      theme, setTheme, activity, usage, certs, users, staff, courses, promos, tasks, subs, reviews, pReviews, orders, progress, logs,
      me, user, staffer, role, isOwner, isManager, isTeacher, isStaff,
      register, login, logout, reviewApplication, pendingApps, updateProfile, changePassword, usageSeconds, streakOf,
      myOrders, courseById, teacherOf, hasAccess, courseRating, teacherRating, platformRating, courseStudents, userScore, leaderboard,
      checkPromo, buy, toggleDone, rateCourse, ratePlatform,
      saveCourse, deleteCourse, savePromo, deletePromo, addStaff, deleteStaff,
      saveTask, deleteTask, submitTask, gradeSub, seedDemo, clearData, log,
    }}>
      {children}
    </Ctx.Provider>
  )
}
