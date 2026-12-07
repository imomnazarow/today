import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../store.jsx'
import { Avatar } from './ui.jsx'
import { Icon } from './Icon.jsx'
import { BRAND } from '../data.js'

export default function Navbar() {
  const { me, user, role, isManager, isStaff, logout, theme, setTheme } = useApp()
  const nav = useNavigate()
  return (
    <header className="nav">
      <div className="container nav-in">
        <div className="nav-left">
          <Link to="/" className="logo">{BRAND}</Link>
          <NavLink to="/" end className="nav-link">Katalog</NavLink>
          {me && <NavLink to={user ? '/panel/reyting' : '/reyting'} className="nav-link">Reyting</NavLink>}
          {isManager && <NavLink to="/admin" className="nav-link">Admin panel</NavLink>}
          {isStaff && <NavLink to="/ustoz" className="nav-link">Vazifalar</NavLink>}
        </div>
        <div className="nav-right">
          <button className="icon-btn" aria-label="Oq/qora rejim" title="Oq/qora rejim"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>
          {me ? (
            <>
              <Link to={user ? '/panel' : '/profil'} className="chip" title="Kabinet">
                <Avatar p={me} size={26} /> {me.firstName}{role === 'student' ? '' : ' • ' + (role === 'owner' ? 'Egasi' : role === 'admin' ? 'Admin' : 'Öqituvçi')}
              </Link>
              <button className="btn ghost" onClick={() => { logout(); nav('/') }}>Çiqiş</button>
            </>
          ) : (
            <>
              <Link className="btn ghost" to="/kiris">Kiriş</Link>
              <Link className="btn solid" to="/royxat">Röyxatdan ötiş</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
