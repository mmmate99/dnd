import { useState } from 'react'
import { characterService } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const CLASSES = ['Harcos', 'Mágus', 'Íjász', 'Tolvaj', 'Papi', 'Druida']
const CLASS_ICON = { Harcos:'⚔️', Mágus:'🔮', Íjász:'🏹', Tolvaj:'🗡️', Papi:'✨', Druida:'🌿' }

export default function CharacterFormModal({ initial, guilds, onClose, onSaved }) {
  const { user, token } = useAuth()
  const toast = useToast()
  const isEdit = !!initial

  const [form, setForm] = useState({
    name:      initial?.name      || '',
    charClass: initial?.charClass || 'Harcos',
    guildId:   initial?.guildId   || '',
  })
  const [saving, setSaving] = useState(false)

  function set(field) { return e => setForm(f => ({ ...f, [field]: e.target.value })) }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const body = { ...form, guildId: form.guildId ? +form.guildId : null }
      if (isEdit) {
        await characterService.update(token, initial.id, body)
        toast.success('Karakter frissítve!')
      } else {
        await characterService.create(token, body, user.id)
        toast.success('Karakter létrehozva! A kaland kezdődik.')
      }
      onSaved()
    } catch (err) {
      toast.error(err?.message || 'Hiba a mentés során.')
    } finally { setSaving(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-title">
          {isEdit ? 'Karakter Szerkesztése' : 'Új Karakter Alkotása'}
        </div>
        <div className="modal-sub">
          {isEdit ? `"${initial.name}" adatainak módosítása` : 'Vezesd be hősöd nevét a krónikába'}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Karakter neve *</label>
            <input className="form-input" value={form.name} onChange={set('name')} required placeholder="pl. Thorn Ashblade" autoFocus />
          </div>

          <div className="form-group">
            <label className="form-label">Kaszt *</label>
            <div className="class-picker">
              {CLASSES.map(cls => (
                <button
                  key={cls}
                  type="button"
                  className={`class-picker-btn ${form.charClass === cls ? 'selected' : ''}`}
                  onClick={() => setForm(f => ({ ...f, charClass: cls }))}
                >
                  <span className="class-picker-icon">{CLASS_ICON[cls]}</span>
                  <span className="class-picker-name">{cls}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Klán (opcionális)</label>
            <select className="form-select" value={form.guildId} onChange={set('guildId')}>
              <option value="">— Klán nélkül —</option>
              {guilds.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>

          {!isEdit && (
            <div style={{
              background: 'rgba(201,168,76,0.06)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              padding: '12px 14px',
              marginBottom: '18px',
              fontFamily: 'var(--font-body)',
              fontStyle: 'italic',
              fontSize: '12px',
              color: 'var(--text-dim)',
              lineHeight: 1.6,
            }}>
              ✦ Alap statisztikák: minden értéked 10-ről indul. Szintlépéskor 5 pontot kapsz elosztásra.
            </div>
          )}

          <div style={{ display:'flex', gap:12, justifyContent:'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Mégse</button>
            <button type="submit" className="btn btn-gold" disabled={saving}>
              {saving ? '⌛ Mentés...' : isEdit ? '✓ Mentés' : '⚔ Karakter Alkotása'}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .class-picker {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
        }
        .class-picker-btn {
          display: flex; flex-direction: column; align-items: center; gap: 5px;
          padding: 12px 8px;
          background: rgba(0,0,0,0.3);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: all var(--transition);
        }
        .class-picker-btn:hover { border-color: var(--border-hover); background: var(--gold-dim); }
        .class-picker-btn.selected { border-color: var(--gold); background: rgba(201,168,76,0.15); }
        .class-picker-icon { font-size: 22px; }
        .class-picker-name {
          font-family: var(--font-ui);
          font-size: 9px; letter-spacing: 1.5px;
          color: var(--text-mid);
        }
        .class-picker-btn.selected .class-picker-name { color: var(--gold); }
      `}</style>
    </div>
  )
}