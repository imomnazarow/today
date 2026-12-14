import { saveFileAs, fmtSize } from '../files.js'
import { Icon } from './Icon.jsx'

// Yuborilgan fayllar röyxati — bosilsa yükläb olinadi
export default function FileList({ files = [] }) {
  if (!files.length) return null
  return (
    <ul className="flist">
      {files.map((f) => (
        <li key={f.id}>
          <Icon name="file" size={16} />
          <button type="button" className="link-btn" onClick={async () => { if (!(await saveFileAs(f))) alert('Fayl bu brauzerda topilmadi') }}>{f.name}</button>
          <small className="muted">{fmtSize(f.size)}</small>
        </li>
      ))}
    </ul>
  )
}
