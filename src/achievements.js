// Yutuqlar: öquvçining faoliyatiga qarab beriladi
export function statsOf(userId, { orders, subs, progress, tasks }) {
  const mine = orders.filter((o) => o.userId === userId)
  const graded = subs.filter((s) => s.userId === userId && s.score != null)
  const lessons = Object.entries(progress).filter(([k]) => k.startsWith(userId + ':')).reduce((a, [, v]) => a + v.length, 0)
  const best = Math.max(0, ...graded.map((s) => Math.round((s.score / (tasks.find((t) => t.id === s.taskId)?.maxScore || 100)) * 100)))
  return {
    orders: mine.length, courses: new Set(mine.map((o) => o.courseId)).size, lessons,
    graded: graded.length, score: graded.reduce((a, s) => a + s.score, 0), best,
  }
}

export const ACH = [
  { id: 'first', icon: 'cart', title: 'Birinçi xarid', desc: 'Birinçi kursni sotib oldingiz', test: (s) => s.orders >= 1 },
  { id: 'l1', icon: 'play', title: 'Birinçi dars', desc: '1 ta darsni körib çiqdingiz', test: (s) => s.lessons >= 1 },
  { id: 'l10', icon: 'book', title: '10 ta dars', desc: '10 ta darsni körib çiqdingiz', test: (s) => s.lessons >= 10 },
  { id: 't1', icon: 'clipboard', title: 'Birinçi vazifa', desc: 'Birinçi vazifangiz tekşirildi', test: (s) => s.graded >= 1 },
  { id: 'p100', icon: 'star', title: '100 ball', desc: 'Jami 100 ball to\'pladingiz', test: (s) => s.score >= 100 },
  { id: 'p300', icon: 'trophy', title: '300 ball', desc: 'Jami 300 ball to\'pladingiz', test: (s) => s.score >= 300 },
  { id: 'best', icon: 'award', title: "A'lo natija", desc: 'Vazifadan 90% va undan yuqori oldingiz', test: (s) => s.best >= 90 },
  { id: 'c3', icon: 'graduation', title: '3 ta kurs', desc: '3 ta turli kursni sotib oldingiz', test: (s) => s.courses >= 3 },
]
