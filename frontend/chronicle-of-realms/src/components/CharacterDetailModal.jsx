import './CharacterDetailModal.css'

const CLASS_ICON  = { Harcos:'⚔️', Mágus:'🔮', Íjász:'🏹', Tolvaj:'🗡️', Papi:'✨', Druida:'🌿' }
const CLASS_COLOR = { Harcos:'#c84040', Mágus:'#8040c8', Íjász:'#40a040', Tolvaj:'#5060b0', Papi:'#c8a040', Druida:'#408060' }

const SKILLS = [
  { key:'strength',     label:'Erő',           icon:'💪' },
  { key:'intelligence', label:'Intelligencia',  icon:'🧠' },
  { key:'dexterity',   label:'Ügyesség',       icon:'🏃' },
  { key:'vitality',    label:'Életerő',         icon:'❤️' },
  { key:'wisdom',      label:'Bölcsesség',      icon:'📖' },
  { key:'luck',        label:'Szerencse',       icon:'🍀' },
]

export default function CharacterDetailModal({ char: c, onClose }) {
  const color    = CLASS_COLOR[c.charClass] || '#c9a84c'
  const total    = SKILLS.reduce((sum, s) => sum + (c[s.key] || 0), 0)
  const maxStat  = Math.max(...SKILLS.map(s => c[s.key] || 0), 1)

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box char-detail-modal">
        <button className="modal-close" onClick={onClose}>✕</button>

        {/* Header */}
        <div className="char-detail-header" style={{ '--cls': color }}>
          <div className="char-detail-class-icon">{CLASS_ICON[c.charClass]}</div>
          <div className="char-detail-title-wrap">
            <h2 className="char-detail-name">{c.name}</h2>
            <div className="char-detail-meta">
              <span className="badge badge-gold">{c.charClass}</span>
              {c.guildName && <span className="badge badge-dim">🛡 {c.guildName}</span>}
              {c.skillPoints > 0 && <span className="badge badge-gold" style={{ animation:'pulse 1.2s ease-in-out infinite' }}>⚡ {c.skillPoints} szabad pont</span>}
            </div>
          </div>
        </div>

        {/* Level progress */}
        <div className="char-detail-level">
          <div className="char-detail-level-row">
            <span className="char-detail-level-label">SZINT</span>
            <span className="char-detail-level-val">{c.level}<span style={{fontSize:14,opacity:.5}}> / 100</span></span>
          </div>
          <div className="stat-bar-track" style={{height:6}}>
            <div className="stat-bar-fill" style={{ width:`${c.level}%`, background:`linear-gradient(to right,${color}88,${color})` }} />
          </div>
          <div style={{ fontFamily:'var(--font-body)', fontStyle:'italic', fontSize:11, color:'var(--text-dim)', marginTop:4 }}>
            {c.level < 100
              ? `${100 - c.level} szint a maximum eléréséhez`
              : '✦ Legendás hős — elérte a maximális szintet'}
          </div>
        </div>

        <hr className="divider" />

        {/* Stats */}
        <div className="char-detail-stats-title">Képességek &nbsp;·&nbsp; <span style={{color:'var(--text-dim)'}}>Összesen: {total}</span></div>

        <div className="char-detail-stats">
          {SKILLS.map(s => {
            const val = c[s.key] || 0
            const pct = Math.min(100, (val / 150) * 100)
            return (
              <div key={s.key} className="char-detail-stat-row">
                <span className="char-detail-stat-icon">{s.icon}</span>
                <span className="char-detail-stat-label">{s.label}</span>
                <div className="char-detail-stat-bar-wrap">
                  <div className="stat-bar-track" style={{height:5}}>
                    <div className="stat-bar-fill" style={{ width:`${pct}%` }} />
                  </div>
                </div>
                <span className="char-detail-stat-val">{val}</span>
              </div>
            )
          })}
        </div>

        <div className="char-detail-footer">
          <button className="btn btn-ghost" onClick={onClose}>Bezárás</button>
        </div>
      </div>
    </div>
  )
}