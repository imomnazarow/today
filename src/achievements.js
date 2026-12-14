import { dayKey, MIN_ACTIVE_SEC } from './data.js'

const DAY = 86400000
const tsOfKey = (k) => new Date(k + 'T12:00:00').getTime()

// Faol kunlar: platformada kamida 1 daqiqa bölgan yoki dars belgilagan kunlar
export function activeDayKeys(userId, usage = {}, activity = []) {
  const set = new Set(Object.entries(usage[userId] || {}).filter(([, v]) => v >= MIN_ACTIVE_SEC).map(([k]) => k))
  activity.filter((a) => a.u === userId).forEach((a) => set.add(dayKey(a.t)))
  return [...set].sort()
}

// Ketma-ket kunlar (seriya)
export function streakInfo(keys, now = Date.now()) {
  const runs = []
  let run = []
  keys.forEach((k, i) => {
    if (i && Math.round((tsOfKey(k) - tsOfKey(keys[i - 1])) / DAY) === 1) run.push(k)
    else { if (run.length) runs.push(run); run = [k] }
  })
  if (run.length) runs.push(run)
  const longest = Math.max(0, ...runs.map((r) => r.length))
  const last = runs[runs.length - 1]
  const gap = last ? Math.round((tsOfKey(dayKey(now)) - tsOfKey(last[last.length - 1])) / DAY) : 99
  const current = last && gap <= 1 ? last.length : 0
  const reachedAt = (goal) => { const r = runs.find((x) => x.length >= goal); return r ? tsOfKey(r[goal - 1]) : null }
  return { current, longest, reachedAt, today: keys.includes(dayKey(now)) }
}

const A = (id, icon, tier, title, desc, motto, value, goal, at) => {
  const done = value >= goal
  return { id, icon, tier, title, desc, motto, value: Math.min(value, goal), goal, done, at: done ? at() : null }
}

const UNIT = { first: 'ta', c3: 'ta kurs', l1: 'dars', l10: 'dars', l25: 'dars', l50: 'dars', t1: 'vazifa', t5: 'vazifa', t15: 'vazifa', best: '%', p100: 'ball', p300: 'ball', p600: 'ball', cert1: 'ta', cert3: 'ta', rev1: 'ta', s3: 'kun', s7: 'kun', s30: 'kun', h5: 'daq', h20: 'daq' }

// Barça yutuqlar. ctx — öquvçining ma'lumotlari
export function buildAchievements(ctx) {
  const { orders, grad, act, certs, reviews, streak, usageDays, lessons, score, best, courses } = ctx
  const cumul = (goal) => { let s = 0; for (const g of grad) { s += g.score; if (s >= goal) return g.gradedAt || g.at } return null }
  const usageAt = (goalSec) => { let s = 0; for (const [k, v] of usageDays) { s += v; if (s >= goalSec) return tsOfKey(k) } return null }
  const totalSec = usageDays.reduce((a, [, v]) => a + v, 0)
  const nthAct = (n) => act[n - 1]?.t ?? act[act.length - 1]?.t ?? orders[0]?.date ?? null
    const list = [
    A('first', 'cart', 'bronze', 'Birinçi xarid', 'Birinçi kursni sotib oling', "Eng uzun yöl birinçi qadamdan boşlanadi. Tabriklaymiz!", orders.length, 1, () => orders[0]?.date),
    A('c3', 'graduation', 'silver', '3 ta kurs', '3 ta turli kursni sotib oling', "Bilimga çuqur kirgan sari yangi imkoniyatlar oçiladi.", courses, 3, () => { const seen = new Set(); for (const o of orders) { seen.add(o.courseId); if (seen.size === 3) return o.date } return null }),
    A('l1', 'play', 'bronze', 'Birinçi dars', '1 ta darsni körib çiqing', 'Boşlaş — yarim ğalaba. Davom eting!', lessons, 1, () => nthAct(1)),
    A('l10', 'book', 'silver', '10 ta dars', '10 ta darsni körib çiqing', 'Har kuni bir qadam — natija kütilmagan bölişi mümkin.', lessons, 10, () => nthAct(10)),
    A('l25', 'book', 'gold', '25 ta dars', '25 ta darsni körib çiqing', 'Siz haqiqiy öquvçisiz. Bu daraja kamdan-kam kişida bor!', lessons, 25, () => nthAct(25)),
    A('l50', 'rocket', 'gold', '50 ta dars', '50 ta darsni körib çiqing', 'To\'xtamang — siz özingizni özingiz ortda qoldiryapsiz!', lessons, 50, () => nthAct(50)),
    A('t1', 'clipboard', 'bronze', 'Birinçi vazifa', 'Birinçi vazifangiz tekşirilsin', 'Amaliyot — bilimning ustozi. Zo\'r boşlanğiç!', grad.length, 1, () => grad[0]?.gradedAt || grad[0]?.at),
    A('t5', 'clipboard', 'silver', '5 ta vazifa', '5 ta vazifa tekşirilsin', 'Intizom natija beradi. Davom eting!', grad.length, 5, () => grad[4]?.gradedAt || grad[4]?.at),
    A('t15', 'clipboard', 'gold', '15 ta vazifa', '15 ta vazifa tekşirilsin', 'Siz vazifalar ustasisiz!', grad.length, 15, () => grad[14]?.gradedAt || grad[14]?.at),
    A('best', 'award', 'silver', "A'lo natija", 'Vazifadan 90% va undan yuqori ball oling', 'Mükammallikka intilganlar yuksaladi!', best, 90, () => { const g = grad.find((x) => x.pct >= 90); return g?.gradedAt || g?.at }),
    A('p100', 'star', 'bronze', '100 ball', 'Jami 100 ball töplang', 'Yulduz boşlanayapti — davom eting!', score, 100, () => cumul(100)),
    A('p300', 'trophy', 'silver', '300 ball', 'Jami 300 ball töplang', 'Ajoyib! Reytingda yuqoriga çiqyapsiz.', score, 300, () => cumul(300)),
    A('p600', 'gem', 'gold', '600 ball', 'Jami 600 ball töplang', 'Siz eng yaxşilar qatoridasiz!', score, 600, () => cumul(600)),
    A('cert1', 'shield', 'silver', 'Birinçi sertifikat', 'Kursni töliq tamamlab sertifikat oling', "Kursni tamamlaş — bu har kimning ham qölidan kelmaydi.", certs.length, 1, () => certs[0]?.at),
    A('cert3', 'crown', 'gold', '3 ta sertifikat', '3 ta kursni tamamlang', 'Haqiqiy bilimdon! Sertifikatlar kolleksiyasi kengayyapti.', certs.length, 3, () => certs[2]?.at),
    A('rev1', 'message', 'bronze', 'Birinçi sharh', 'Kursga baho va sharh qoldiring', 'Fikringiz boşqalarga yöl körsatadi.', reviews.length, 1, () => reviews[0]?.at),
    A('s3', 'flame', 'bronze', '3 kunlik seriya', '3 kun ketma-ket platformadan foydalaning', 'Odat shakllanyapti — to\'xtamang!', streak.longest, 3, () => streak.reachedAt(3)),
    A('s7', 'flame', 'silver', '7 kunlik seriya', '7 kun ketma-ket platformadan foydalaning', 'Bir hafta to\'xtovsiz! Intizomingizga tahsin.', streak.longest, 7, () => streak.reachedAt(7)),
    A('s30', 'flame', 'gold', '30 kunlik seriya', '30 kun ketma-ket platformadan foydalaning', 'Bir oy to\'xtovsiz — bu haqiqiy iroda!', streak.longest, 30, () => streak.reachedAt(30)),
    A('h5', 'timer', 'bronze', '5 soat', 'Platformada jami 5 soat vaqt ötkazing', 'Vaqtingizni bilimga sarflayapsiz — zo\'r tanlov!', Math.floor(totalSec / 60), 300, () => usageAt(5 * 3600)),
    A('h20', 'timer', 'gold', '20 soat', 'Platformada jami 20 soat vaqt ötkazing', 'Sabr va mehnat — muvaffaqiyat kaliti!', Math.floor(totalSec / 60), 1200, () => usageAt(20 * 3600)),
  ]
  return list.map((a) => ({ ...a, unit: UNIT[a.id] || '' }))
}

// Bitta öquvçi uçun kontekst yiğiş
export function achievementCtx(userId, { orders, subs, progress, tasks, activity, usage, certs, reviews }) {
  const mine = orders.filter((o) => o.userId === userId).sort((a, b) => a.date - b.date)
  const grad = subs.filter((s) => s.userId === userId && s.score != null)
    .map((s) => ({ ...s, pct: Math.round((s.score / (tasks.find((t) => t.id === s.taskId)?.maxScore || 100)) * 100) }))
    .sort((a, b) => (a.gradedAt || a.at) - (b.gradedAt || b.at))
  const act = activity.filter((a) => a.u === userId).sort((a, b) => a.t - b.t)
  const lessons = Object.entries(progress).filter(([k]) => k.startsWith(userId + ':')).reduce((a, [, v]) => a + v.length, 0)
  const keys = activeDayKeys(userId, usage, activity)
  return {
    orders: mine, grad, act, lessons, courses: new Set(mine.map((o) => o.courseId)).size,
    score: grad.reduce((a, g) => a + g.score, 0), best: Math.max(0, ...grad.map((g) => g.pct)),
    certs: certs.filter((c) => c.userId === userId).sort((a, b) => a.at - b.at),
    reviews: reviews.filter((r) => r.userId === userId).sort((a, b) => a.at - b.at),
    streak: streakInfo(keys), usageDays: Object.entries(usage[userId] || {}).sort(([a], [b]) => (a < b ? -1 : 1)),
  }
}
