import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Compass, UserRound, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth, useLanguage } from '../context/AppContexts'
import { LANGUAGES, translate } from '../i18n'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { language, setLanguage } = useLanguage()
  const { user } = useAuth()
  const navigate = useNavigate()

  const links = [
    ['/', 'Home'], ['/explore', 'Explore'], ['/chat', 'AI Assistant'],
    ['/budget', 'Budget'], ['/nearby', 'Nearby'], ['/map', 'Map'],
  ]

  return (
    <header className="navbar">
      <Link className="brand" to="/" onClick={() => setOpen(false)}>
        <span className="brand-mark"><Compass size={22} /></span>
        <span>Vizag <b>Explorer</b></span>
      </Link>
      <button className="menu-button" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
      <nav className={open ? 'nav-links open' : 'nav-links'}>
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} onClick={() => setOpen(false)}>{translate(label, language)}</NavLink>
        ))}
      </nav>
      <div className="nav-actions">
        <select aria-label={translate('Language', language)} value={language} onChange={(event) => setLanguage(event.target.value)}>
          {LANGUAGES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
        <button className="icon-button" aria-label="Profile" onClick={() => navigate(user ? '/profile' : '/login')}>
          <UserRound size={19} />
        </button>
      </div>
    </header>
  )
}
