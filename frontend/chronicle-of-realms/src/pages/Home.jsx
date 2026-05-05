import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { guildService, characterService } from '../api/client'
import AuthModal from '../components/AuthModal'
import { useAuth } from '../context/AuthContext'
import './Home.css'

const CLASS_INFO = [
  { icon: '⚔️', name: 'Harcos', desc: 'Acél és kitartás. A csata frontvonalán áll.', color: '#c84040' },
  { icon: '🔮', name: 'Mágus',  desc: 'Árkán erők mestere. A tudás hatalom.',      color: '#8040c8' },
  { icon: '🏹', name: 'Íjász',  desc: 'Távolból sújt le. Éles szem, gyors kéz.',   color: '#40a040' },
  { icon: '🗡️', name: 'Tolvaj', desc: 'Árnyékból csap. A csend fegyvere.',          color: '#404080' },
  { icon: '✨', name: 'Papi',   desc: 'Isteni kegyelem és gyógyítás.',              color: '#c8a040' },
  { icon: '🌿', name: 'Druida', desc: 'A természet hangja. Élet és halál.',         color: '#408060' },
]

const STATS = [
  { label: 'Aktív karakter', icon: '⚔', value: '5+' },
  { label: 'Klán', icon: '🛡', value: '3+' },
  { label: 'Max szint', icon: '👑', value: '100' },
  { label: 'Skill kategória', icon: '⚡', value: '6' },
]

export default function Home() {
  const { user } = useAuth()
  const [authModal, setAuthModal] = useState(null)
  const [guilds, setGuilds] = useState([])
  const [chars, setChars] = useState([])

  useEffect(() => {
    guildService.getAll().then(setGuilds).catch(() => {})
    characterService.getAll().then(setChars).catch(() => {})
  }, [])

  return (
    <div className="home">
      {/* Hero */}
      <section className="home-hero">
        <div className="home-hero-bg" />
        <div className="home-hero-grid" />
        <div className="home-hero-content">
          <div className="home-badge">⚔ &nbsp; FANTASY KARAKTERMENEDZSMENT &nbsp; ⚔</div>
          <h1 className="home-hero-title">A Birodalom<br/>Krónikása</h1>
          <p className="home-hero-sub">
            Hozd létre hősödet, csatlakozz egy klánhoz, és írj legendát.<br/>
            Szintet lépve <em>te</em> döntöd el, mivé válsz.
          </p>

          {user ? (
            <div className="home-hero-btns">
              <Link to="/my-characters" className="btn btn-gold btn-lg">📜 Karakterlapjaim</Link>
              <Link to="/characters"    className="btn btn-outline btn-lg">⚔ Összes Karakter</Link>
            </div>
          ) : (
            <div className="home-hero-btns">
              <button className="btn btn-gold btn-lg" onClick={() => setAuthModal('register')}>⚔ Kalandor leszek</button>
              <button className="btn btn-outline btn-lg" onClick={() => setAuthModal('login')}>Már ismernek</button>
            </div>
          )}
        </div>

        <div className="home-scroll-hint">
          <span>GÖRGESS TOVÁBB</span>
          <div className="scroll-arrow" />
        </div>
      </section>

      {/* Stats strip */}
      <section className="home-stats">
        {STATS.map(s => (
          <div key={s.label} className="home-stat">
            <span className="home-stat-icon">{s.icon}</span>
            <span className="home-stat-val">{s.value}</span>
            <span className="home-stat-label">{s.label}</span>
          </div>
        ))}
      </section>

      {/* Classes */}
      <section className="home-section">
        <div className="page-container">
          <div style={{ textAlign:'center', marginBottom: 40 }}>
            <h2 style={{ fontSize: 'clamp(18px,3vw,30px)', letterSpacing: 3 }}>Választható Kasztok</h2>
            <div className="ornament-divider">✦ ── ── ✦</div>
          </div>
          <div className="class-grid">
            {CLASS_INFO.map(c => (
              <div key={c.name} className="class-card card">
                <div className="class-card-icon" style={{ textShadow: `0 0 20px ${c.color}55` }}>{c.icon}</div>
                <div className="class-card-name">{c.name}</div>
                <div className="class-card-desc">{c.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Skills info */}
      <section className="home-section home-section-dark">
        <div className="page-container">
          <div style={{ textAlign:'center', marginBottom: 40 }}>
            <h2 style={{ fontSize: 'clamp(18px,3vw,30px)', letterSpacing: 3 }}>Fejlesztési Rendszer</h2>
            <div className="ornament-divider">✦ ── ── ✦</div>
            <p style={{ fontFamily:'var(--font-body)', fontStyle:'italic', color:'var(--text-mid)', marginTop:'-16px', fontSize:15 }}>
              Szintlépéskor 5 pontot kapsz — te döntöd el, hova kerülnek
            </p>
          </div>
          <div className="skills-grid">
            {[
              { key:'Erő',          icon:'💪', desc:'Fizikai erő, közelharci sebzés' },
              { key:'Intelligencia',icon:'🧠', desc:'Mágikus erő, max. mana' },
              { key:'Ügyesség',     icon:'🏃', desc:'Sebesség, kitérés, kritikus találat' },
              { key:'Életerő',      icon:'❤️', desc:'Max. HP, ellenállás' },
              { key:'Bölcsesség',   icon:'📖', desc:'Mana regeneráció, gyógyítás ereje' },
              { key:'Szerencse',    icon:'🍀', desc:'Zsákmány, kritikus esély, ritka esetek' },
            ].map(s => (
              <div key={s.key} className="skill-info-card card">
                <span style={{ fontSize:28 }}>{s.icon}</span>
                <div className="skill-info-name">{s.key}</div>
                <div className="skill-info-desc">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent guilds preview */}
      {guilds.length > 0 && (
        <section className="home-section">
          <div className="page-container">
            <div className="page-header">
              <div>
                <h2 style={{ fontSize: 'clamp(18px,3vw,28px)', letterSpacing: 2 }}>Aktív Klánok</h2>
                <p className="page-sub">Csatlakozz vagy alapíts sajátot</p>
              </div>
              <Link to="/guilds" className="btn btn-outline btn-sm">Összes megtekintése →</Link>
            </div>
            <div className="home-preview-grid">
              {guilds.slice(0, 3).map(g => (
                <div key={g.id} className="home-preview-card card">
                  <div className="home-preview-icon">🛡️</div>
                  <div className="home-preview-name">{g.name}</div>
                  <div className="home-preview-meta">
                    <span className="badge badge-gold">{g.memberCount || 0} / {g.maxMembers} tag</span>
                  </div>
                  <p className="home-preview-desc">{g.description?.slice(0, 80)}{g.description?.length > 80 ? '…' : ''}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {!user && (
        <section className="home-cta">
          <div className="home-cta-inner">
            <h2>Készen állsz a kalandra?</h2>
            <p className="home-hero-sub">Regisztrálj ingyen és kezdd el karaktered históriáját ma.</p>
            <button className="btn btn-gold btn-lg" onClick={() => setAuthModal('register')}>
              📜 Regisztráció — Ingyenes
            </button>
          </div>
        </section>
      )}

      {authModal && <AuthModal initialMode={authModal} onClose={() => setAuthModal(null)} />}
    </div>
  )
}