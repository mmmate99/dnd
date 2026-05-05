import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import AuthModal from './AuthModal'
import './Navbar.css'

export default function Navbar() {
  const { user, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [authModal, setAuthModal] = useState(null) // 'login' | 'register' | null
  const [menuOpen, setMenuOpen] = useState(false)

  function handleLogout() {
    logout()
    toast.info('Viszlát, kalandor!')
    navigate('/')
  }

  return (
    <>
      <nav className="navbar">
        <NavLink to="/" className="nav-brand">
          <span className="nav-brand-icon">⚔</span>
          Chronicle of Realms
        </NavLink>

        <button className="nav-hamburger" onClick={() => setMenuOpen(o => !o)}>
          {menuOpen ? '✕' : '☰'}
        </button>

        <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <li><NavLink to="/" end onClick={() => setMenuOpen(false)}>Főoldal</NavLink></li>
          <li><NavLink to="/guilds" onClick={() => setMenuOpen(false)}>🛡 Klánok</NavLink></li>
          <li><NavLink to="/characters" onClick={() => setMenuOpen(false)}>⚔ Karakterek</NavLink></li>
          {user && <li><NavLink to="/my-characters" onClick={() => setMenuOpen(false)}>📜 Karakterlapjaim</NavLink></li>}
          <li><NavLink to="/hall-of-fame" onClick={() => setMenuOpen(false)}>👑 Csarnok</NavLink></li>
        </ul>

        <div className="nav-auth-wrap">
          {user ? (
            <div className="nav-user">
              <span className="nav-username">
                <span className="nav-username-dot">◈</span>
                {user.username}
              </span>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Kilépés</button>
            </div>
          ) : (
            <div className="nav-guest-btns">
              <button className="btn btn-ghost btn-sm" onClick={() => setAuthModal('login')}>Belépés</button>
              <button className="btn btn-gold btn-sm"  onClick={() => setAuthModal('register')}>Regisztráció</button>
            </div>
          )}
        </div>
      </nav>

      {authModal && (
        <AuthModal
          initialMode={authModal}
          onClose={() => setAuthModal(null)}
        />
      )}
    </>
  )
}