import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import Navbar    from './components/Navbar'
import Intro     from './components/Intro'
import Home      from './pages/Home'
import Guilds    from './pages/Guilds'
import Characters from './pages/Characters'
import HallOfFame from './pages/HallOfFame'
import './styles/global.css'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="loading-center" style={{minHeight:'60vh'}}>
      <div className="spinner"/>
      <span className="loading-text">Azonosítás...</span>
    </div>
  )
  return user ? children : <Navigate to="/" replace />
}

function AppShell() {
  const [introSeen, setIntroSeen] = useState(() => sessionStorage.getItem('cr_intro') === '1')

  function handleIntroEnter() {
    sessionStorage.setItem('cr_intro', '1')
    setIntroSeen(true)
  }

  if (!introSeen) return <Intro onEnter={handleIntroEnter} />

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/"             element={<Home />} />
        <Route path="/guilds"       element={<Guilds />} />
        <Route path="/characters"   element={<Characters />} />
        <Route path="/hall-of-fame" element={<HallOfFame />} />
        <Route path="/my-characters" element={
          <ProtectedRoute><Characters myOnly /></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: '28px 32px',
        textAlign: 'center',
        fontFamily: 'var(--font-body)',
        fontStyle: 'italic',
        fontSize: 13,
        color: 'var(--text-dim)',
      }}>
        ✦ &nbsp; Chronicle of Realms &nbsp; ✦ &nbsp; Minden jog fenntartva &nbsp; ✦
        <div style={{marginTop:4, fontSize:11}}>
          .NET 8 + SQLite + React &nbsp;·&nbsp; Webfejlesztés projektmunka
        </div>
      </footer>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppShell />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}