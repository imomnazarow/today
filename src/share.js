import { iconSvg } from './components/Icon.jsx'
import { BRAND } from './data.js'

const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src })
const svgImg = (name, color, size, sw) => loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(iconSvg(name, color, size, sw)))
const toBlob = (cv) => new Promise((res) => cv.toBlob(res, 'image/png'))
async function fonts() {
  try { await Promise.all(['500 24px Inter', '700 40px Inter', '800 60px Inter'].map((f) => document.fonts.load(f))) } catch { /* shrift yüklanmasa ham davom etamiz */ }
}
// Matnni kenglikka siğdirib, qatorlarga bölib çizadi; oxirgi qator y sini qaytaradi
function wrap(c, text, x, y, maxW, lh, maxLines = 3) {
  const words = String(text).split(' ')
  let line = '', lines = []
  words.forEach((w) => {
    const t = line ? line + ' ' + w : w
    if (c.measureText(t).width > maxW && line) { lines.push(line); line = w } else line = t
  })
  if (line) lines.push(line)
  lines.slice(0, maxLines).forEach((l, i) => c.fillText(l, x, y + i * lh))
  return y + (Math.min(lines.length, maxLines) - 1) * lh
}
function fit(c, text, weight, maxPx, minPx, maxW) {
  let px = maxPx
  do { c.font = `${weight} ${px}px Inter, sans-serif`; px -= 2 } while (c.measureText(text).width > maxW && px > minPx)
}

// Yutuq uçun ulaşiş rasmi (1080×1080) — post yoki story uçun
export async function achievementImage({ a, name, dateText }) {
  await fonts()
  const W = 1080, H = 1080
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H
  const c = cv.getContext('2d')
  c.fillStyle = '#0a0a0b'; c.fillRect(0, 0, W, H)
  const g = c.createRadialGradient(W / 2, 330, 20, W / 2, 330, 620)
  g.addColorStop(0, 'rgba(24,100,234,.55)'); g.addColorStop(1, 'rgba(24,100,234,0)')
  c.fillStyle = g; c.fillRect(0, 0, W, H)
  const bg = c.createLinearGradient(W / 2 - 140, 190, W / 2 + 140, 470)
  bg.addColorStop(0, '#4f8cff'); bg.addColorStop(1, '#1864ea')
  c.beginPath(); c.arc(W / 2, 330, 140, 0, Math.PI * 2); c.fillStyle = bg; c.fill()
  c.lineWidth = 10; c.strokeStyle = 'rgba(255,255,255,.25)'; c.stroke()
  c.drawImage(await svgImg(a.icon, '#ffffff', 256, 1.7), W / 2 - 80, 250, 160, 160)
  c.textAlign = 'center'; c.fillStyle = '#8ab9ff'; c.font = '700 32px Inter, sans-serif'
  c.fillText('TABRIKLAYMIZ!', W / 2, 560)
  c.fillStyle = '#ffffff'; fit(c, a.title, 800, 84, 44, 900); c.fillText(a.title, W / 2, 655)
  c.fillStyle = '#b8b8c4'; c.font = '500 32px Inter, sans-serif'
  const y = wrap(c, a.motto, W / 2, 735, 820, 46, 3)
  c.fillStyle = '#ffffff'; c.font = '700 34px Inter, sans-serif'; c.fillText(name, W / 2, y + 90)
  c.fillStyle = '#8a8a96'; c.font = '500 26px Inter, sans-serif'; c.fillText(dateText, W / 2, y + 130)
  try { const logo = await loadImg('/logo-white.png'); const lw = 150; c.drawImage(logo, W / 2 - lw / 2, 1000, lw, (lw * logo.height) / logo.width) }
  catch { c.fillStyle = '#fff'; c.font = '800 36px Inter, sans-serif'; c.fillText(BRAND, W / 2, 1040) }
  return toBlob(cv)
}

// Sertifikat (1600×1131, A4 nisbati)
export async function certificateImage({ name, course, teacher, dateText, id }) {
  await fonts()
  const W = 1600, H = 1131
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H
  const c = cv.getContext('2d')
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H)
  c.strokeStyle = '#1864ea'; c.lineWidth = 10; c.strokeRect(34, 34, W - 68, H - 68)
  c.strokeStyle = '#bcd3ff'; c.lineWidth = 3; c.strokeRect(62, 62, W - 124, H - 124)
  c.textAlign = 'center'
  try { const logo = await loadImg('/logo-blue.png'); const lw = 240; c.drawImage(logo, W / 2 - lw / 2, 110, lw, (lw * logo.height) / logo.width) } catch { /* logo bölmasa ham davom */ }
  c.fillStyle = '#0b1b3a'; c.font = '800 78px Inter, sans-serif'
  if ('letterSpacing' in c) c.letterSpacing = '10px'
  c.fillText('SERTIFIKAT', W / 2, 330)
  if ('letterSpacing' in c) c.letterSpacing = '0px'
  c.fillStyle = '#5b6478'; c.font = '500 30px Inter, sans-serif'
  c.fillText('Ushbu sertifikat quyidagi öquvçiga beriladi', W / 2, 400)
  c.fillStyle = '#1864ea'; fit(c, name, 800, 92, 48, 1200); c.fillText(name, W / 2, 520)
  c.fillStyle = '#bcd3ff'; c.fillRect(W / 2 - 360, 548, 720, 4)
  c.fillStyle = '#5b6478'; c.font = '500 30px Inter, sans-serif'
  c.fillText('kursni muvaffaqiyatli tamamlagani uçun', W / 2, 620)
  c.fillStyle = '#0b1b3a'; c.font = '700 54px Inter, sans-serif'
  wrap(c, `«${course}»`, W / 2, 710, 1200, 66, 2)
  // muhr
  const sg = c.createLinearGradient(W / 2 - 70, 830, W / 2 + 70, 970)
  sg.addColorStop(0, '#4f8cff'); sg.addColorStop(1, '#1864ea')
  c.beginPath(); c.arc(W / 2, 905, 70, 0, Math.PI * 2); c.fillStyle = sg; c.fill()
  c.drawImage(await svgImg('check', '#ffffff', 128, 2.2), W / 2 - 38, 867, 76, 76)
  // pastki qatorlar
  c.textAlign = 'left'; c.fillStyle = '#0b1b3a'; c.font = '700 32px Inter, sans-serif'; c.fillText(dateText, 140, 925)
  c.fillStyle = '#8a93a6'; c.font = '500 24px Inter, sans-serif'; c.fillText('Berilgan sana', 140, 962)
  c.textAlign = 'right'; c.fillStyle = '#0b1b3a'; c.font = '700 32px Inter, sans-serif'; c.fillText(teacher || BRAND, W - 140, 925)
  c.fillStyle = '#8a93a6'; c.font = '500 24px Inter, sans-serif'; c.fillText('Öqituvçi', W - 140, 962)
  c.textAlign = 'center'; c.fillStyle = '#8a93a6'; c.font = '500 22px Inter, sans-serif'; c.fillText(`Sertifikat raqami: ${id}`, W / 2, 1040)
  return toBlob(cv)
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = filename
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
// Telefonda rasm bilan, kompyuterda matn bilan ulaşadi. 'shared' | 'cancel' | 'unsupported'
export async function shareBlob(blob, filename, { title, text, url }) {
  const file = new File([blob], filename, { type: 'image/png' })
  try {
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title, text }); return 'shared' }
    if (navigator.share) { await navigator.share({ title, text, url }); return 'shared' }
  } catch (e) { if (e?.name === 'AbortError') return 'cancel' }
  return 'unsupported'
}
export const telegramUrl = (text, url) => `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
export async function copyText(t) { try { await navigator.clipboard.writeText(t); return true } catch { return false } }
