// ============ BOŞLANĞIÇ MA'LUMOTLAR ============
// Bular faqat BIRINÇI marta yüklanadi. Keyin kurslar, promokodlar va hodimlar
// Admin paneldan boşqariladi (brauzer xotirasida saqlanadi).
// Videolar NAMUNA — kursni tahrirlab, öz YouTube linkingizni qöying.

// Platforma nomi — faqat şu yerda özgartirsangiz, hamma joyda almaşadi
export const BRAND = 'today'

export const ALL = 'Barçasi'
export const CATEGORIES = [ALL, 'Dasturlaş', 'Dizayn', 'Marketing', 'Biznes']
export const LEVELS = ['Boşlanğiç', 'Örta', 'Yuqori']
export const YEAR_MS = 365 * 24 * 60 * 60 * 1000
const NOW = Date.now()

const V = {
  react: 'bMknfKXIFA8', js: 'PkZNo7MFNFg', html: 'UB1O30fR-EE', css: 'yfoY53QXEnI',
  py: 'rfscVS0vtbw', node: 'Oe421EPjeBE', git: 'RGOj5yH7evk',
}
const L = (title, duration, video) => ({ title, duration, video: V[video] || video })

// ---------- Hodimlar ----------
export const OWNER = {
  id: 'OWN-001', role: 'owner', firstName: 'Saidolim', lastName: 'Imomnazarov',
  login: 'teachme_ISS', password: 'teachuz_001', experience: '', avatar: '', createdAt: NOW, createdBy: '—',
  bio: `${BRAND} platformasi egasi, FullStack dasturçi va dizayner.`,
}
const T = (n, firstName, lastName, experience, bio) => ({
  id: 'TCH-00' + n, role: 'teacher', firstName, lastName, login: 'ustoz' + n, password: `ustoz${n}234`,
  experience, bio, avatar: '', createdAt: NOW, createdBy: 'OWN-001',
})
export const SEED_STAFF = [
  OWNER,
  { id: 'ADM-001', role: 'admin', firstName: 'Demo', lastName: 'Admin', login: 'admin', password: 'admin123', experience: '', bio: '', avatar: '', createdAt: NOW, createdBy: 'OWN-001' },
  T(1, 'Anvar', 'Soliyev', '8 yil', "Ayti kompaniyalarida Full-Stack dasturçi böyiça 8 yillik tajriba. 40 dan ortiq loyiha yaratgan, 300+ öquvçiga dasturlaşni örgatgan."),
  T(2, 'Madina', 'Karimova', '6 yil', "Mahalliy va xalqaro mijozlar uçun mobil ilova va veb-interfeyslar dizayn qilgan. Figma va dizayn tizimlari böyiça mentor."),
  T(3, 'Dilşod', 'Rahimov', '5 yil', "React va Next.js'da yirik loyihalar ustida işlagan frontend dasturçi. Kod körib çiqiş (code review) ni yaxşi körsatadi."),
  T(4, 'Nodira', 'Aliyeva', '7 yil', "Python dasturçi va data-analitik. Universitetda va onlayn kurslarda boşlanğiçlarga dasturlaşni tuşuntiriş böyiça tajribaga ega."),
  T(5, 'Jasur', 'Toşmatov', '9 yil', "Brend, logotip va qadoq dizayni böyiça 9 yillik tajriba. 60+ brend uçun vizual uslub yaratgan."),
  T(6, 'Sevara', 'Yusupova', '5 yil', "SMM va kontent-strateg. Oziq-ovqat va ta'lim brendlarining ijtimoiy tarmoqlarini yurgizgan."),
  T(7, 'Bobur', 'Hamidov', '7 yil', "Performance-marketolog. Google va Meta reklamalari, SEO va analitika böyiça amaliy mutaxassis."),
  T(8, 'Aziz', 'Umarov', '10 yil', "Bir neçta startapning asoschisi va investor. Biznes-modellar va moliyaviy rejalaştiriş böyiça konsultant."),
]

// ---------- Kurslar ----------
const C = (o) => ({ badge: '', ...o })
export const SEED_COURSES = [
  C({ id: 'fullstack', category: 'Dasturlaş', badge: 'OMMABOP', teacherId: 'TCH-001', level: 'Örta', months: 6, price: 1200000,
    title: 'Full-Stack Web Dasturlaş (Next.js & Laravel)',
    desc: "Frontend'dan backend'gaça — zamonaviy veb-ilova yaratişni boşidan işga tuşirgaça örganasiz.",
    about: "Bu kurs Full-Stack dasturçi bölişni xohlaganlar uçun. Frontend (Next.js) va backend (Laravel) tomonlarini bitta real loyiha ustida birga örganasiz. Oxirida deploy qilingan, işlaydigan ilova portfolioga qöşiladi.",
    learn: ['Next.js bilan zamonaviy veb-sahifalar yaratiş', "Laravel'da REST API va autentifikatsiya", "Ma'lumotlar bazasi bilan işlaş (MySQL, migratsiyalar)", 'Git va loyihani serverga joylaş (deploy)'],
    requirements: ['Kompyuter va internet', "HTML/CSS/JS dan boşlanğiç tuşunçalar (kursda qisqaça takrorlanadi)"],
    audience: ["Frontend yoki backend'ni boşidan örganmoqçi bölganlar", 'Işga kirişga portfolio tayyorlamoqçi bölganlar'],
    lessons: [L('Kurs bilan tanişuv va reja', '12:30', 'git'), L('HTML va CSS asoslari', '25:10', 'html'), L('JavaScript: asosiy tuşunçalar', '32:45', 'js'), L('Next.js bilan birinçi sahifa', '28:00', 'react'), L('Laravel: marşrutlar va kontrollerlar', '35:20', 'node'), L('Loyihani deploy qilış', '18:40', 'git')] }),
  C({ id: 'uxui', category: 'Dizayn', badge: 'YANGI', teacherId: 'TCH-002', level: 'Boşlanğiç', months: 3, price: 950000,
    title: 'UX/UI Dizayn Asoslari va Figma',
    desc: 'Foydalanuvçi tajribasi va interfeys dizaynini Figma yordamida amaliy örganing.',
    about: "Kursda foydalanuvçini tuşunişdan boşlab, tayyor interfeys va prototipgaça bölgan töliq jarayonni örganasiz. Har moduldan keyin portfolio uçun amaliy işlar bajarasiz.",
    learn: ['UX tadqiqot va user flow tuziş', 'Figma: komponentlar va auto-layout', 'Ranglar, tipografika va grid', 'Prototip yaratiş va ishlab çiqaruvçiga topşiriş'],
    requirements: ['Kompyuter va Figma (bepul)', 'Dizayn tajribasi şart emas'],
    audience: ['Dizayner bölişni xohlovçilar', 'Dasturçi va marketologlar'],
    lessons: [L('UX nima va u nima uçun kerak', '10:15', 'css'), L('Figma interfeysi bilan tanişuv', '20:30', 'css'), L('Ranglar va tipografika', '18:05', 'html'), L('Komponentlar va auto-layout', '26:40', 'css'), L('Prototip va animatsiya', '22:10', 'html')] }),
  C({ id: 'react', category: 'Dasturlaş', badge: 'TOP', teacherId: 'TCH-003', level: 'Örta', months: 4, price: 890000,
    title: 'React.js: Noldan Professionalgaça',
    desc: 'React, hooklar, router va state boşqaruvi — haqiqiy loyihalar orqali.',
    about: "React'ni nazariya bilan emas, haqiqiy loyihalar bilan örganasiz. Komponentlar, hooklar, router va API bilan işlaş ketma-ket va amaliy tartibda berilgan.",
    learn: ['Komponentlar, props va state', 'useEffect va custom hooklar', 'React Router bilan ko\'p sahifali ilova', 'API bilan işlaş va xatolarni boşqariş'],
    requirements: ['JavaScript asoslari (o\'zgaruvçilar, funksiyalar, massivlar)'],
    audience: ['Frontend dasturçi bölişni xohlaganlar', 'JavaScript\'ni bilib, keyingi qadamni izlayotganlar'],
    lessons: [L('React nima va nega kerak', '14:00', 'react'), L('Komponentlar va JSX', '22:30', 'react'), L('State va hooklar', '30:15', 'react'), L('React Router bilan sahifalar', '24:50', 'react')] }),
  C({ id: 'python', category: 'Dasturlaş', teacherId: 'TCH-004', level: 'Boşlanğiç', months: 5, price: 790000,
    title: 'Python: Dasturlaşga Kiriş',
    desc: 'Python tilini boşidan örganib, kiçik loyihalar va avtomatlaştiriş skriptlari yozasiz.',
    about: "Python tilini noldan örganasiz va har bölimdan keyin kiçik amaliy loyiha yasaysiz. Kurs oxirida kundalik işlarni avtomatlaştiradigan skriptlar yoza olasiz.",
    learn: ["Sintaksis va ma'lumot turlari", 'Funksiyalar va OOP asoslari', 'Fayllar va kutubxonalar bilan işlaş', 'Kiçik loyihalar yaratiş'],
    requirements: ['Kompyuter', 'Dasturlaş tajribasi şart emas'],
    audience: ['Dasturlaşni boşidan örganmoqçi bölganlar', 'Işini avtomatlaştirmoqçi bölganlar'],
    lessons: ['ZqFjXM8k-PY', 'nitlLnbp7ak', 'fTaLQKNuOXU', 'xforSDte5-4', 'xforSDte5-4', 'djtv5NMIBSY', 'djtv5NMIBSY', 'ne2ZoZ7q3UY', '_1eGzQpAtC8', '92UuA1jneuQ', '019Dzhf0rB0', '982dbRh0Efg', 'QH5Q_dyj3dI', 'PQTJT44_5L8', 'Zp8hhWN_qwQ', 'sVsnh6xP_AY', 's2SsA2_64o4', 'ArIW3EAtNF4', 'IJPmoc-RIO4', 'Wpp6tXpMGgM', '1XOYa0BlF54', '_aDyBPYAeyU', 'VqEWbr1erXc', 'vNeZD2LTI94', 'uzNp5XNOZ_I'].map((v, i) => L(`${i + 1}-dars`, '—', v)) }),
  C({ id: 'graphic', category: 'Dizayn', teacherId: 'TCH-005', level: 'Boşlanğiç', months: 3, price: 650000,
    title: 'Grafik Dizayn: Brend va Qadoq',
    desc: "Logotip, brend uslubi va qadoq dizayni — professional dizayner közi bilan.",
    about: "Kursda logotip, brend uslubi va qadoq dizayni bir-biriga boğliq jarayon sifatida örgatiladi. Mijoz bilan işlaş va topşiriqni qabul qildirişga alohida e'tibor beriladi.",
    learn: ['Kompozitsiya va rang nazariyasi', 'Logotip yaratiş', 'Brend uslubi (brandbook)', 'Qadoq va dieline tayyorlaş'],
    requirements: ['Kompyuter va dizayn dasturi (Illustrator yoki Figma)'],
    audience: ['Grafik dizayner bölişni xohlovçilar', 'Özining brendini yaratayotganlar'],
    lessons: [L('Dizayn tamoyillari', '15:00', 'css'), L('Logotip yaratiş', '27:20', 'html'), L('Brend uslubi (brandbook)', '24:00', 'css'), L('Qadoq dizayni', '29:30', 'html')] }),
  C({ id: 'smm', category: 'Marketing', badge: 'YANGI', teacherId: 'TCH-006', level: 'Boşlanğiç', months: 2, price: 550000,
    title: 'SMM: Ijtimoiy Tarmoqlarda Marketing',
    desc: 'Kontent-reja, targeting va analitika — brendni ijtimoiy tarmoqlarda rivojlantiriş.',
    about: "Brendni ijtimoiy tarmoqlarda boşqariş uçun kerak bölgan hamma narsa: reja, kontent, reklama va hisobot. Darslar real keyslar asosida qurilgan.",
    learn: ['Kontent-reja tuziş', 'Instagram va Telegram strategiyasi', 'Targeting reklamasi sozlaş', 'Natijalarni tahlil qilış'],
    requirements: ['Telefon yoki kompyuter', 'Ijtimoiy tarmoqlardan foydalana olış'],
    audience: ['SMM-menejer bölişni xohlovçilar', 'Öz biznesini rivojlantirmoqçi bölganlar'],
    lessons: [L('SMM nima va kim uçun', '09:40', 'git'), L('Kontent-reja tuziş', '21:15', 'git'), L('Targeting reklamasi', '26:00', 'git'), L('Analitika va hisobot', '17:50', 'git')] }),
  C({ id: 'digital', category: 'Marketing', teacherId: 'TCH-007', level: 'Örta', months: 3, price: 720000,
    title: 'Digital Marketing Strategiyasi',
    desc: "SEO, reklama va voronka — onlayn biznes uçun töliq marketing tizimi.",
    about: "Onlayn biznes uçun töliq marketing tizimini qurasiz: voronka, SEO, reklama va byudjet. Har modul amaliy topşiriq bilan tugaydi.",
    learn: ['Marketing voronkasini qurış', 'SEO asoslari', 'Google va Meta reklamalari', 'KPI va byudjetni boşqariş'],
    requirements: ['Marketing böyiça boşlanğiç tuşunçalar'],
    audience: ['Marketologlar', 'Onlayn biznes egalari'],
    lessons: [L('Digital marketing xaritasi', '13:30', 'git'), L('SEO asoslari', '28:40', 'git'), L('Reklama kampaniyalari', '31:00', 'git'), L('Byudjet va KPI', '19:20', 'git')] }),
  C({ id: 'startup', category: 'Biznes', teacherId: 'TCH-008', level: 'Örta', months: 2, price: 850000,
    title: "Startap: Ğoyadan Biznesgaça",
    desc: "Biznes-model, MVP va investor bilan muloqot — startapni boşlaş uçun amaliy kurs.",
    about: "Ğoyani tekşirişdan investorga taqdimot qilişgaça bölgan yöl amaliy körsatiladi. Kurs oxirida özingizning biznes-modelingiz va pitch deck'ingiz tayyor bölişi mümkin.",
    learn: ["Ğoyani bozorda tekşiriş", 'Biznes-model kanvasi', 'MVP va birinçi mijozlar', 'Moliya va pitch tayyorlaş'],
    requirements: ["Biznes ğoyasi (bölmasa kursda topasiz)"],
    audience: ['Startap boşlamoqçi bölganlar', 'Tadbirkorlar'],
    lessons: [L("Ğoyani tekşiriş", '16:10', 'git'), L('Biznes-model kanvasi', '24:30', 'git'), L('MVP va birinçi mijozlar', '22:45', 'git'), L('Pitch deck tayyorlaş', '27:00', 'git')] }),
]

// ---------- Vazifalar ----------
const K = (n, courseId, teacherId, title, desc) => ({ id: 'T-00' + n, courseId, title, desc, maxScore: 100, createdBy: teacherId, createdAt: NOW })
export const SEED_TASKS = [
  K(1, 'fullstack', 'TCH-001', "Röyxat (todo) ilovasi", "Next.js'da vazifalar röyxati ilovasini yasang: qöşiş, öçiriş va bajarildi deb belgilaş. Kodingiz (GitHub) linkini yuboring."),
  K(2, 'uxui', 'TCH-002', 'Mobil ilova ekrani', "Ixtiyoriy ilova uçun bosh ekranni Figma'da dizayn qiling. Figma faylingiz linkini yuboring."),
  K(3, 'react', 'TCH-003', 'Counter va röyxat', "useState bilan hisoblagiç va röyxat komponentini yozing. Kodni yuboring."),
  K(4, 'python', 'TCH-004', 'Kalkulyator', "Python'da oddiy konsol kalkulyatori yozing (+, −, ×, ÷). Kodni yuboring."),
  K(5, 'graphic', 'TCH-005', 'Logotip taklifi', "Ixtiyoriy brend uçun logotip yasang va qisqaça tuşuntirma yozing."),
  K(6, 'smm', 'TCH-006', '7 kunlik kontent-reja', "Tanlagan brendingiz uçun 7 kunlik kontent-reja tuzing."),
  K(7, 'digital', 'TCH-007', 'Voronka sxemasi', "Tanlagan mahsulot uçun marketing voronkasini çizib tuşuntiring."),
  K(8, 'startup', 'TCH-008', 'Biznes-model kanvasi', "Ğoyangiz uçun biznes-model kanvasini töldiring."),
]

// ---------- Promokodlar ----------
// type: 'percent' (foiz) yoki 'fixed' (söm). maxUses: 0 = cheksiz.
export const SEED_PROMOS = [
  ['TEACH10', 10], ['WELCOME20', 20], ['STUDENT30', 30],
].map(([code, value]) => ({ code, type: 'percent', value, maxUses: 0, onePerUser: false, expiresAt: null, courseId: '', active: true, createdBy: 'OWN-001', createdAt: NOW }))

// ---------- Yordamçi funksiyalar ----------
export const money = (n) => Number(n).toLocaleString('en-US') + ' UZS'
export const fmtDate = (t) => new Date(t).toLocaleDateString('ru-RU')
export const fmtDateTime = (t) => new Date(t).toLocaleString('ru-RU')
export const fullName = (p) => (p ? `${p.firstName} ${p.lastName}` : '—')
export const ROLE_LABEL = { owner: 'Platforma egasi', admin: 'Admin', teacher: 'Öqituvçi', student: 'Öquvçi' }

export function ytId(v) {
  const m = String(v).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)
  return m ? m[1] : v
}

// ---------- Vaqt, seriya va ikonka yordamçilari ----------
export const MIN_ACTIVE_SEC = 60 // kun «faol» hisoblanişi uçun kamida 1 daqiqa
export const dayKey = (t = Date.now()) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
// days: { 'YYYY-MM-DD': soniya }; period: today | week | month | year
export function periodSum(days = {}, period, now = new Date()) {
  const y = now.getFullYear(), m = now.getMonth(), d = now.getDate(), dow = (now.getDay() + 6) % 7
  const start = period === 'today' ? new Date(y, m, d) : period === 'week' ? new Date(y, m, d - dow) : period === 'month' ? new Date(y, m, 1) : new Date(y, 0, 1)
  const s = dayKey(start), e = dayKey(now)
  return Object.entries(days).reduce((a, [k, v]) => (k >= s && k <= e ? a + v : a), 0)
}
export function fmtDur(sec) {
  const m = Math.round(sec / 60)
  if (sec > 0 && m < 1) return '1 daqiqadan kam'
  if (m < 60) return `${m} daq`
  const h = Math.floor(m / 60)
  return m % 60 ? `${h} soat ${m % 60} daq` : `${h} soat`
}
export const isActive = (s) => (s.status || 'active') === 'active'

// Kurs nomi va yönalişidan ikonka tanlaş
export function courseIcon(c) {
  const t = `${c.title} ${c.category}`.toLowerCase()
  if (/react/.test(t)) return 'atom'
  if (/python/.test(t)) return 'terminal'
  if (/full-stack|web|next|laravel/.test(t)) return 'globe'
  if (/ux|ui|figma/.test(t)) return 'layout'
  if (/grafik|logo|brend|qadoq/.test(t)) return 'pen'
  if (/smm|ijtimoiy/.test(t)) return 'megaphone'
  if (/digital|marketing/.test(t)) return 'trending'
  if (/startap|biznes/.test(t)) return 'rocket'
  return { Dasturlaş: 'code', Dizayn: 'palette', Marketing: 'megaphone', Biznes: 'briefcase' }[c.category] || 'book'
}
export const categoryIcon = (cat) => ({ Dasturlaş: 'code', Dizayn: 'palette', Marketing: 'megaphone', Biznes: 'briefcase' }[cat] || 'book')

export const LEVEL_HINT = {
  Boşlanğiç: "Noldan boşlaganlar uçun — oldindan bilim shart emas",
  Örta: 'Asoslarni bilganlar uçun — bilimni keyingi bosqiçga ko\'taradi',
  Yuqori: 'Tajribali mutaxassislar uçun — çuqur va murakkab mavzular',
}
