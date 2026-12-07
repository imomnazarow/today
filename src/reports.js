import { fmtDate, fmtDateTime, fullName, ROLE_LABEL, BRAND } from './data.js'

const FN = BRAND.toLowerCase().replace(/[^a-z0-9]+/g, '')

const q = (v) => {
  const s = String(v ?? '')
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
const toCSV = (rows) => 'sep=;\n' + rows.map((r) => r.map(q).join(';')).join('\n')

export function download(name, rows) {
  const blob = new Blob(['\ufeff' + toCSV(rows)], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')

// Hisobot boşi: admin bölsa "Admin: FIO", owner bölsa faqat sana va vaqt
const head = (title, actor) => [
  [title],
  ...(actor && actor.role !== 'owner' ? [['Admin', fullName(actor)]] : []),
  ['Sana va vaqt', fmtDateTime(Date.now())],
  [],
]
const avg = (rs) => (rs.length ? (rs.reduce((s, r) => s + r.stars, 0) / rs.length).toFixed(2) : '')

export function statsReport(d, actor) {
  const now = Date.now()
  const revenue = d.orders.reduce((s, o) => s + o.price, 0)
  const rows = [
    ...head(`${BRAND} — statistika hisoboti`, actor),
    ["Umumiy ko'rsatkichlar"],
    ['Röyxatdan ötganlar', d.users.length],
    ['Sotuvlar soni', d.orders.length],
    ["Jami tüşüm (UZS)", revenue],
    ['Faol dostuplar', d.orders.filter((o) => o.expiresAt > now).length],
    [`${BRAND} örtaça bahosi`, avg(d.pReviews)],
    ['Tekşirilmagan vazifalar', d.subs.filter((s) => s.score == null).length],
    [],
    ['Kurslar'],
    ['Kurs', 'Yönaliş', 'Öqituvçi', 'Narx', 'Sotuv', 'Tüşüm', 'Örtaça baho', 'Baholar soni'],
    ...d.courses.map((c) => {
      const os = d.orders.filter((o) => o.courseId === c.id), rs = d.reviews.filter((r) => r.courseId === c.id)
      return [c.title, c.category, fullName(d.staff.find((s) => s.id === c.teacherId)), c.price, os.length, os.reduce((s, o) => s + o.price, 0), avg(rs), rs.length]
    }),
    [],
    ['Promokodlar'],
    ['Kod', 'Turi', 'Qiymat', 'Limit', 'Işlatilgan', 'Holat'],
    ...d.promos.map((p) => [p.code, p.type === 'percent' ? 'Foiz' : "So'm", p.value, p.maxUses || 'Cheksiz', d.orders.filter((o) => o.promo === p.code).length, p.active ? 'Faol' : 'Nofaol']),
    [],
    ['Foydalanuvçilar'],
    ['ID', 'F.I.O', 'Yoş', 'Aloqa', 'Röyxatdan ötgan', 'Kurslar soni', 'Sarflagan (UZS)', 'Jami ball'],
    ...d.users.map((u) => {
      const os = d.orders.filter((o) => o.userId === u.id)
      return [u.id, fullName(u), u.age, u.contact, fmtDate(u.createdAt), os.length, os.reduce((s, o) => s + o.price, 0),
        d.subs.filter((s) => s.userId === u.id && s.score != null).reduce((a, s) => a + s.score, 0)]
    }),
  ]
  download(`${FN}-statistika-${stamp()}.csv`, rows)
}

export function userReport(d, u, actor) {
  const os = d.orders.filter((o) => o.userId === u.id)
  const ss = d.subs.filter((s) => s.userId === u.id)
  const cname = (id) => d.courses.find((c) => c.id === id)?.title || id
  const tname = (id) => d.tasks.find((t) => t.id === id)?.title || id
  const rows = [
    ...head(`Foydalanuvçi hisoboti — ${fullName(u)}`, actor),
    ["Shaxsiy ma'lumotlar"],
    ['ID', u.id], ['F.I.O', fullName(u)], ['Yoş', u.age], ['Aloqa', u.contact], ['Röyxatdan ötgan sana', fmtDate(u.createdAt)], ['Bio', u.bio || ''],
    ['Jami ball', ss.filter((s) => s.score != null).reduce((a, s) => a + s.score, 0)],
    ['Sarflagan (UZS)', os.reduce((s, o) => s + o.price, 0)],
    [],
    ['Sotib olingan kurslar'],
    ['Buyurtma', 'Kurs', 'Asl narx', 'Çegirma', 'Töłangan', 'Promokod', 'Sana', 'Dostup muddati'],
    ...os.map((o) => [o.id, cname(o.courseId), o.original ?? o.price, o.discount ?? 0, o.price, o.promo || '', fmtDate(o.date), fmtDate(o.expiresAt)]),
    [],
    ['Vazifalar'],
    ['Kurs', 'Vazifa', 'Ball', 'Maks. ball', 'Holat', 'Yuborilgan sana', 'Tekşirgan'],
    ...ss.map((s) => [cname(s.courseId), tname(s.taskId), s.score ?? '', d.tasks.find((t) => t.id === s.taskId)?.maxScore ?? '', s.score == null ? 'Tekşirilmoqda' : 'Tekşirilgan', fmtDate(s.at), s.gradedBy || '']),
  ]
  download(`${FN}-${u.id}-${stamp()}.csv`, rows)
}

export function logsReport(d, actor) {
  download(`${FN}-faoliyat-${stamp()}.csv`, [
    ...head(`${BRAND} — hodimlar faoliyati jurnali`, actor),
    ['Sana va vaqt', 'Hodim', 'Lavozim', 'Amal', 'Tafsilot'],
    ...[...d.logs].reverse().map((l) => [fmtDateTime(l.at), l.actorName, ROLE_LABEL[l.role] || l.role, l.action, l.details]),
  ])
}

export function staffReport(d, actor) {
  download(`${FN}-hodimlar-${stamp()}.csv`, [
    ...head(`${BRAND} — hodimlar röyxati`, actor),
    ['ID', 'F.I.O', 'Lavozim', 'Login', 'Tajriba', 'Kurslar soni', "Qöşilgan sana", 'Kim qöşgan'],
    ...d.staff.map((s) => [s.id, fullName(s), ROLE_LABEL[s.role], s.login, s.experience, d.courses.filter((c) => c.teacherId === s.id).length, fmtDate(s.createdAt), fullName(d.staff.find((x) => x.id === s.createdBy)) === '—' ? s.createdBy : fullName(d.staff.find((x) => x.id === s.createdBy))]),
  ])
}
