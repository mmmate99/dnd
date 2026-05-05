import { useState, useEffect, useCallback } from 'react'
import { guildService, characterService } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import './Guilds.css'

const EMPTY_FORM = { name: '', description: '', foundedDate: '', maxMembers: 50 }

export default function Guilds() {
  const { user, token } = useAuth()
  const toast = useToast()

  const [guilds, setGuilds]         = useState([])
  const [loading, setLoading]       = useState(true)
  const [search, setSearch]         = useState('')
  const [formModal, setFormModal]   = useState(null) // null | 'create' | guild object
  const [deleteModal, setDeleteModal] = useState(null)
  const [viewModal, setViewModal]   = useState(null)
  const [members, setMembers]       = useState([])
  const [form, setForm]             = useState(EMPTY_FORM)
  const [saving, setSaving]         = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try { setGuilds(await guildService.getAll(token)) }
    catch { toast.error('Nem sikerült betölteni a klánokat.') }
    finally { setLoading(false) }
  }, [token])

  useEffect(() => { load() }, [load])

  function openCreate() {
    setForm(EMPTY_FORM)
    setFormModal('create')
  }
  function openEdit(g) {
    setForm({ name: g.name, description: g.description, foundedDate: g.foundedDate?.slice(0,10) || '', maxMembers: g.maxMembers })
    setFormModal(g)
  }
  async function openView(g) {
    setViewModal(g)
    try { setMembers(await characterService.getByGuild(token, g.id)) }
    catch { setMembers([]) }
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    try {
      if (formModal === 'create') {
        await guildService.create(token, form)
        toast.success('Klán sikeresen létrehozva!')
      } else {
        await guildService.update(token, formModal.id, form)
        toast.success('Klán frissítve!')
      }
      setFormModal(null)
      load()
    } catch (err) {
      toast.error(err?.message || 'Hiba a mentés során.')
    } finally { setSaving(false) }
  }

  async function handleDelete() {
    try {
      await guildService.remove(token, deleteModal.id)
      toast.success('Klán feloszlatva.')
      setDeleteModal(null)
      load()
    } catch (err) { toast.error(err?.message || 'Hiba a törlés során.') }
  }

  const filtered = guilds.filter(g =>
    g.name.toLowerCase().includes(search.toLowerCase()) ||
    g.description?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page-container anim-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">🛡 Klánok & Guildek</h1>
          <p className="page-sub">A birodalom nagy szövetségei</p>
        </div>
        <div style={{ display:'flex', gap:12, flexWrap:'wrap', alignItems:'center' }}>
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input className="search-input" placeholder="Keresés..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {user && <button className="btn btn-gold" onClick={openCreate}>+ Új Klán</button>}
        </div>
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner"/><span className="loading-text">Betöltés...</span></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🛡️</div>
          <div className="empty-title">NINCS KLÁN</div>
          <div className="empty-desc">{search ? 'Nincs ilyen nevű klán.' : 'Még nem alakult egyetlen szövetség sem.'}</div>
          {user && !search && <button className="btn btn-gold" onClick={openCreate}>Első klán alapítása</button>}
        </div>
      ) : (
        <div className="guilds-grid">
          {filtered.map(g => (
            <div key={g.id} className="guild-card card">
              <div className="guild-card-header">
                <span className="guild-card-icon">🛡️</span>
                <div className="guild-card-info">
                  <div className="guild-card-name">{g.name}</div>
                  <div className="guild-card-date">Alapítva: {g.foundedDate?.slice(0,10) || '–'}</div>
                </div>
              </div>

              <p className="guild-card-desc">{g.description || <em style={{opacity:.4}}>Nincs leírás.</em>}</p>

              <div className="guild-card-meta">
                <div className="guild-members-bar">
                  <div className="stat-bar-label">
                    <span>Tagok</span>
                    <span>{g.memberCount || 0} / {g.maxMembers}</span>
                  </div>
                  <div className="stat-bar-track">
                    <div className="stat-bar-fill" style={{ width: `${Math.min(100, ((g.memberCount||0)/g.maxMembers)*100)}%` }} />
                  </div>
                </div>
              </div>

              <div className="guild-card-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => openView(g)}>👥 Tagok</button>
                {user && <>
                  <button className="btn btn-outline btn-sm" onClick={() => openEdit(g)}>✎ Szerkesztés</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteModal(g)}>✕ Törlés</button>
                </>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {formModal !== null && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setFormModal(null)}>
          <div className="modal-box">
            <button className="modal-close" onClick={() => setFormModal(null)}>✕</button>
            <div className="modal-title">{formModal === 'create' ? 'Új Klán Alapítása' : 'Klán Szerkesztése'}</div>
            <div className="modal-sub">{formModal === 'create' ? 'Vezesd be szövetséged nevét a krónikába' : `"${formModal.name}" adatainak módosítása`}</div>

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Klán neve *</label>
                <input className="form-input" value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} required placeholder="pl. Ezüst Sárkány" />
              </div>
              <div className="form-group">
                <label className="form-label">Leírás</label>
                <textarea className="form-textarea" value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))} placeholder="A klán rövid bemutatása..." rows={3} />
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <div className="form-group">
                  <label className="form-label">Alapítás dátuma</label>
                  <input className="form-input" type="date" value={form.foundedDate} onChange={e => setForm(f=>({...f,foundedDate:e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Max létszám</label>
                  <input className="form-input" type="number" min={1} max={500} value={form.maxMembers} onChange={e => setForm(f=>({...f,maxMembers:+e.target.value}))} required />
                </div>
              </div>
              <div style={{ display:'flex', gap:12, justifyContent:'flex-end', marginTop:8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setFormModal(null)}>Mégse</button>
                <button type="submit" className="btn btn-gold" disabled={saving}>
                  {saving ? '⌛ Mentés...' : formModal === 'create' ? '+ Alapítás' : '✓ Mentés'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteModal(null)}>
          <div className="modal-box" style={{ maxWidth: 400 }}>
            <div className="modal-title" style={{ color: '#e05050' }}>Klán Feloszlatása</div>
            <div className="modal-sub">Ez a művelet nem visszavonható</div>
            <p style={{ fontFamily:'var(--font-body)', fontStyle:'italic', color:'var(--text-mid)', fontSize:14, lineHeight:1.7, textAlign:'center' }}>
              Biztosan feloszlatod a <strong style={{color:'var(--gold)'}}>{deleteModal.name}</strong> klánját?<br/>
              A tagok klán nélkül maradnak.
            </p>
            <div className="confirm-actions">
              <button className="btn btn-ghost" onClick={() => setDeleteModal(null)}>Mégse</button>
              <button className="btn btn-danger" onClick={handleDelete}>✕ Feloszlatás</button>
            </div>
          </div>
        </div>
      )}

      {/* Members Modal */}
      {viewModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setViewModal(null)}>
          <div className="modal-box" style={{ maxWidth: 560 }}>
            <button className="modal-close" onClick={() => setViewModal(null)}>✕</button>
            <div className="modal-title">{viewModal.name}</div>
            <div className="modal-sub">Klán tagjai ({members.length} / {viewModal.maxMembers})</div>
            {members.length === 0 ? (
              <div className="empty-state" style={{ padding:'32px 0' }}>
                <div className="empty-icon" style={{ fontSize:32 }}>👥</div>
                <div className="empty-title">NINCS TAG</div>
                <div className="empty-desc">Még senki sem csatlakozott ehhez a klánhoz.</div>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Karakter</th>
                    <th>Kaszt</th>
                    <th>Szint</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map(m => (
                    <tr key={m.id}>
                      <td style={{color:'var(--parchment)'}}>{m.name}</td>
                      <td>{CLASS_ICON[m.charClass] || '?'} {m.charClass}</td>
                      <td><span className="badge badge-gold">Szint {m.level}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const CLASS_ICON = { Harcos:'⚔️', Mágus:'🔮', Íjász:'🏹', Tolvaj:'🗡️', Papi:'✨', Druida:'🌿' }