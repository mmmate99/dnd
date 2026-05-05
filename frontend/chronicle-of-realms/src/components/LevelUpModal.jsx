import { useState } from 'react'
import './LevelUpModal.css'

const SKILLS = [
  { key: 'strength',     label: 'Erő',          icon: '💪', desc: 'Fizikai erő, közelharci sebzés',    color: '#c84040' },
  { key: 'intelligence', label: 'Intelligencia', icon: '🧠', desc: 'Mágikus erő, max. mana',            color: '#8040c8' },
  { key: 'dexterity',   label: 'Ügyesség',      icon: '🏃', desc: 'Sebesség, kitérés, kritikus',       color: '#40a040' },
  { key: 'vitality',    label: 'Életerő',        icon: '❤️', desc: 'Max. HP, fizikai ellenállás',       color: '#c84060' },
  { key: 'wisdom',      label: 'Bölcsesség',     icon: '📖', desc: 'Mana regen, gyógyítás ereje',      color: '#c8a040' },
  { key: 'luck',        label: 'Szerencse',      icon: '🍀', desc: 'Zsákmány esély, kritikus arány',   color: '#40a060' },
]

export default function LevelUpModal({ char, onDistribute, onClose }) {
  const available = char.skillPoints || 0
  const [alloc, setAlloc] = useState(
    Object.fromEntries(SKILLS.map(s => [s.key, 0]))
  )

  const spent = Object.values(alloc).reduce((a, b) => a + b, 0)
  const remaining = available - spent

  function add(key) {
    if (remaining <= 0) return
    setAlloc(a => ({ ...a, [key]: a[key] + 1 }))
  }
  function sub(key) {
    if (alloc[key] <= 0) return
    setAlloc(a => ({ ...a, [key]: a[key] - 1 }))
  }
  function reset() {
    setAlloc(Object.fromEntries(SKILLS.map(s => [s.key, 0])))
  }

  function handleConfirm() {
    if (spent === 0) return
    onDistribute(alloc)
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box levelup-modal">
        <button className="modal-close" onClick={onClose}>✕</button>

        <div className="levelup-header">
          <div className="levelup-spark">⚡</div>
          <div className="modal-title">Skill Pontok Elosztása</div>
          <div className="modal-sub">
            <strong style={{ color: 'var(--gold)' }}>{char.name}</strong> — {char.level}. szint
          </div>
        </div>

        <div className="levelup-points-bar">
          <span className="levelup-points-label">Elosztható pont</span>
          <span className="levelup-points-val">{remaining}</span>
          <span className="levelup-points-total">/ {available}</span>
        </div>

        <div className="levelup-progress">
          <div
            className="levelup-progress-fill"
            style={{ width: `${available > 0 ? (spent / available) * 100 : 0}%` }}
          />
        </div>

        <div className="levelup-skills">
          {SKILLS.map(s => {
            const current = (char[s.key] || 0)
            const added   = alloc[s.key]
            const maxBar  = Math.max(current + added, 1)
            const pct     = Math.min(100, ((current + added) / 150) * 100)

            return (
              <div key={s.key} className="skill-row" style={{ '--sk-color': s.color }}>
                <div className="skill-row-left">
                  <span className="skill-row-icon">{s.icon}</span>
                  <div className="skill-row-info">
                    <span className="skill-row-label">{s.label}</span>
                    <span className="skill-row-desc">{s.desc}</span>
                  </div>
                </div>

                <div className="skill-row-right">
                  <div className="skill-bar-wrap">
                    <div className="skill-bar-track">
                      <div className="skill-bar-base"  style={{ width: `${Math.min(100,(current/150)*100)}%` }} />
                      <div className="skill-bar-added" style={{ width: `${Math.min(100,(added/150)*100)}%`, left: `${Math.min(100,(current/150)*100)}%` }} />
                    </div>
                  </div>

                  <div className="skill-controls">
                    <button
                      className="skill-btn minus"
                      onClick={() => sub(s.key)}
                      disabled={added === 0}
                    >−</button>

                    <span className="skill-val">
                      {current}
                      {added > 0 && <span className="skill-added">+{added}</span>}
                    </span>

                    <button
                      className="skill-btn plus"
                      onClick={() => add(s.key)}
                      disabled={remaining === 0}
                    >+</button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="levelup-actions">
          <button className="btn btn-ghost btn-sm" onClick={reset} disabled={spent === 0}>
            ↺ Visszaállítás
          </button>
          <div style={{ flex:1 }} />
          <button className="btn btn-ghost" onClick={onClose}>Mégse</button>
          <button
            className="btn btn-gold"
            onClick={handleConfirm}
            disabled={spent === 0}
          >
            ⚡ Megerősítés ({spent} pont)
          </button>
        </div>

        {remaining === 0 && spent > 0 && (
          <div className="levelup-ready">
            ✦ Minden pont elosztva — erősítsd meg!
          </div>
        )}
      </div>
    </div>
  )
}