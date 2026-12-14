// Vazifa fayllari brauzerning IndexedDB xotirasida saqlanadi (localStorage kiçik, fayl uçun yetmaydi).
// Haqiqiy ishga tuşirişda fayllar serverga (Supabase, S3 va h.k.) yüklanadi.
const DB = 'today-files', ST = 'files'
export const MAX_FILES = 3
export const MAX_SIZE = 10 * 1024 * 1024 // 10 MB

const open = () => new Promise((res, rej) => {
  const r = indexedDB.open(DB, 1)
  r.onupgradeneeded = () => r.result.createObjectStore(ST)
  r.onsuccess = () => res(r.result)
  r.onerror = () => rej(r.error)
})
export async function putFile(file) {
  const db = await open()
  const id = 'F' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
  await new Promise((res, rej) => { const tx = db.transaction(ST, 'readwrite'); tx.objectStore(ST).put(file, id); tx.oncomplete = res; tx.onerror = () => rej(tx.error) })
  return id
}
export async function getFile(id) {
  const db = await open()
  return new Promise((res, rej) => { const r = db.transaction(ST).objectStore(ST).get(id); r.onsuccess = () => res(r.result || null); r.onerror = () => rej(r.error) })
}
export async function removeFile(id) {
  const db = await open()
  return new Promise((res) => { const tx = db.transaction(ST, 'readwrite'); tx.objectStore(ST).delete(id); tx.oncomplete = res; tx.onerror = res })
}
export async function saveFileAs(meta) {
  const blob = await getFile(meta.id)
  if (!blob) return false
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = meta.name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
  return true
}
export const fmtSize = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`)
