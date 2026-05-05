import { useState, useEffect } from 'react'
import { characterService } from '../api/client'
import { useAuth } from '../context/AuthContext'
import CharacterDetailModal from '../components/CharacterDetailModal'
import './HallOfFame.css'

const CLASS_ICON  = { Harcos:'⚔️', Mágus:'🔮', Íjász:'🏹', Tolvaj:'🗡️', Papi:'✨', Druida:'🌿' }
const CLASS_COLOR = { Harcos:'#c84040', Mágus:'#8040c8', Íjász:'#40a040', Tolvaj:'#5060b0', Papi:'#c8a040', Druida:'#408060' }
const RANK_ICON   = ['👑', '🥈', '🥉']

export default function HallOfFame() {
  const { token } = useAuth()
  const [chars, setChars]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [detail, setDetail]     = useState(null)

  useEffect(() => {
    characterService.getAll(token)
      .then(all => {
        const sorted = [...all].sort((a, b) => {
          if (b.level !== a.level) return b.level - a.level
          const totalA = ['strength','intelligence','dexterity','vitality','wisdom','luck'].reduce((s,k) => s+(a[k]||0), 0)
          const totalB = ['strength','intelligence','dexterity','vitality','wisdom','luck'].reduce((s,k) => s+(b[k]||0), 0)
          return totalB - totalA
        })
        setChars(sorted.slice(0, 10))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [token])

  return (
    <div className="page-container anim-fade-in">
      <div style={{ textAlign:'center', marginBottom:48 }}>
        <h1 className="page-title" style={{ fontSize:'clamp(24px,5vw,52px)' }}>👑 Dicsőség Csarnoka</h1>
        <div className="ornament-divider">✦ ── ── ── ── ✦</div>
        <p style={{ fontFamily:'var(--font-body)', fontStyle:'italic', color:'var(--text-mid)', fontSize:15 }}>
          A birodalom leghíresebb hősei és legendái — örök emléknek
        </p>
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner"/><span className="loading-text">Betöltés...</span></div>
      ) : chars.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👑</div>
          <div className="empty-title">A CSARNOK ÜRES</div>
          <div className="empty-desc">Még egyetlen hős sem írta be nevét a legendák közé.</div>
        </div>
      ) : (
        <>
          {/* Top 3 podium */}
          {chars.length >= 1 && (
            <div className="hof-podium">
              {/* 2nd */}
              {chars[1] && (
                <div className="hof-podium-slot hof-2nd" onClick={() => setDetail(chars[1])}>
                  <div className="hof-podium-rank">🥈</div>
                  <div className="hof-podium-icon" style={{ color: CLASS_COLOR[chars[1].charClass] }}>{CLASS_ICON[chars[1].charClass]}</div>
                  <div className="hof-podium-name">{chars[1].name}</div>
                  <div className="hof-podium-class">{chars[1].charClass}</div>
                  <div className="hof-podium-level">Szint {chars[1].level}</div>
                  <div className="hof-podium-base hof-base-2" />
                </div>
              )}
              {/* 1st */}
              <div className="hof-podium-slot hof-1st" onClick={() => setDetail(chars[0])}>
                <div className="hof-crown-glow" />
                <div className="hof-podium-rank">👑</div>
                <div className="hof-podium-icon" style={{ color: CLASS_COLOR[chars[0].charClass] }}>{CLASS_ICON[chars[0].charClass]}</div>
                <div className="hof-podium-name">{chars[0].name}</div>
                <div className="hof-podium-class">{chars[0].charClass}</div>
                <div className="hof-podium-level">Szint {chars[0].level}</div>
                <div className="hof-podium-base hof-base-1" />
              </div>
              {/* 3rd */}
              {chars[2] && (
                <div className="hof-podium-slot hof-3rd" onClick={() => setDetail(chars[2])}>
                  <div className="hof-podium-rank">🥉</div>
                  <div className="hof-podium-icon" style={{ color: CLASS_COLOR[chars[2].charClass] }}>{CLASS_ICON[chars[2].charClass]}</div>
                  <div className="hof-podium-name">{chars[2].name}</div>
                  <div className="hof-podium-class">{chars[2].charClass}</div>
                  <div className="hof-podium-level">Szint {chars[2].level}</div>
                  <div className="hof-podium-base hof-base-3" />
                </div>
              )}
            </div>
          )}

          {/* Rest of top 10 */}
          {chars.length > 3 && (
            <>
              <div className="ornament-divider" style={{marginTop:40}}>── ── ── ──</div>
              <div className="hof-list">
                {chars.slice(3).map((c, i) => {
                  const rank  = i + 4
                  const total = ['strength','intelligence','dexterity','vitality','wisdom','luck'].reduce((s,k) => s+(c[k]||0), 0)
                  return (
                    <div key={c.id} className="hof-list-row card" onClick={() => setDetail(c)}>
                      <span className="hof-list-rank">#{rank}</span>
                      <span className="hof-list-icon">{CLASS_ICON[c.charClass]}</span>
                      <div className="hof-list-info">
                        <span className="hof-list-name">{c.name}</span>
                        <span className="hof-list-meta">{c.charClass}{c.guildName ? ` · ${c.guildName}` : ''}</span>
                      </div>
                      <div className="hof-list-stats">
                        <span className="badge badge-gold">Szint {c.level}</span>
                        <span className="hof-list-total">∑ {total}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </>
      )}

      {detail && <CharacterDetailModal char={detail} onClose={() => setDetail(null)} />}
    </div>
  )
}