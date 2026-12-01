import { useState } from 'react'
import {
  ShieldCheck, Menu, X, UserRound, LogIn, LogOut,
} from 'lucide-react'

function Logo({ navigate }) {
  return (
    <button className="brand" onClick={() => navigate('home')} aria-label="CyberSetu home">
      <span className="brand-mark"><ShieldCheck size={21} /></span>
      <span>Cyber<span>Setu</span></span>
    </button>
  )
}

export default function AppHeader({ route, navigate, user, onLogout, onSignIn, serviceStatus }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const navItems = [
    ['home', 'Home'], ['schemes', 'Schemes'], ['scam', 'Scam Check'],
    ['assistant', 'Assistant'], ['help', 'Help'],
  ]

  if (user && ['PANCHAYAT_ADMIN', 'DISTRICT_ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    navItems.push(['dashboard', 'Dashboard'])
  }

  const handleNavigate = (next) => {
    navigate(next)
    setMenuOpen(false)
  }

  return (
    <header className="topbar">
      <div className="nav-wrap">
        <Logo navigate={handleNavigate} />
        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          {navItems.map(([id, label]) => (
            <button key={id} className={route === id ? 'active' : ''} onClick={() => handleNavigate(id)}>
              {label}
            </button>
          ))}
        </nav>
        <div className="nav-actions">
          <span className={`service-status ${serviceStatus}`} title={`API service ${serviceStatus}`}>
            <span />
            {serviceStatus === 'checking' ? 'Connecting' : serviceStatus === 'online' ? 'Service online' : 'Service offline'}
          </span>
          {user ? (
            <button className="profile-btn" onClick={onLogout} title="Sign out">
              <UserRound size={18} /><span>{user.name.split(' ')[0]}</span><LogOut size={16} />
            </button>
          ) : (
            <button className="login-btn" onClick={onSignIn}><LogIn size={17} /> Sign in</button>
          )}
          <button className="menu-btn" onClick={() => setMenuOpen(open => !open)} aria-label="Toggle menu">
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
