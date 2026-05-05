import { useState, useEffect, useCallback } from 'react'
import { characterService, guildService } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import LevelUpModal from '../components/LevelUpModal'
import CharacterFormModal from '../components/CharacterFormModal'
import CharacterDetailModal from '../components/CharacterDetailModal'
import './Characters.css'

export const CLASS_ICON = { Harcos:'⚔️', Mágus:'🔮', Íjász:'🏹', Tolvaj:'🗡️', Papi:'✨', Druida:'🌿' }
export const CLASS_COLOR = { Harcos:'#c84040', Mágus:'#8040c8', Íjász:'#40a040', Tolvaj:'#5060b0', Papi:'#c8a040', Druida:'#408060' }

export default function Characters({ myOnly = false }) {
  const { user, token } = useAuth()
  const toast = useToast()

  const [chars, setChars]           = useState([])
  const [guilds, setGuilds]         = useState([])
  const [loading, setLoading]       = useState(true)
  const [search, setSearch]         = useState('')
  const [filterClass, setFilterClass] = useState('all')
  const [formModal, setFormModal]   = useState(null)
  const [deleteModal, setDeleteModal] = useState(null)
  const [levelUpModal, setLevelUpModal] = useState(null)
  const [detailModal, setDetailModal] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const userId = myOnly ? user?.id : null
      const [c, g] = await Promise.all([
        characterService.getAll(token, userId),
        guildService.getAll(token),
      ])
      setChars(c); setGuilds(g)
    } catch { toast.error('Nem sikerült betölteni.') }
    finally { setLoading(false) }
  }, [token, myOnly, user])

  useEffect(() => { load() }, [load])

  async function handleDelete() {
    try {
      await characterService.remove(token, deleteModal.id)
      toast.success('Karakter törölve.')
      setDeleteModal(null); load()
    } catch (err) { toast.error(err?.message || 'Hiba.') }
  }

  async function handleLevelUp(id) {
    try {
      const updated = await characterService.levelUp(token, id)
      toast.success(`${updated.name} elérte a ${updated.level}. szintet! +5 pontot kaptál.`)
      setLevelUpModal(updated)
      load()
    } catch (err) { toast.error(err?.message || 'Hiba.') }
  }

  async function handleDistribute(charId, distribution) {
    try {
      const updated = await characterService.distribute(token, charId, distribution)
      toast.success('Skillek elosztva!')
      setLevelUpModal(null)
      // refresh chars
      setChars(prev => prev.map(c => c.id === updated.id ? updated : c))
    } catch (err) { toast.error(err?.message || 'Hiba.') }
  }

  const classes = ['all', ...Object.keys(CLASS_ICON)]

  const filtered = chars.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase())
    const matchClass  = filterClass === 'all' || c.charClass === filterClass
    return matchSearch && matchClass
  })

  const isOwner = (c) => user && c.userId === user.id

  return (
    <div className="page-container anim-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">{myOnly ? '📜 Karakterlapjaim' : '⚔ Karakterek'}</h1>
          <p className="page-sub">
            {myOnly ? 'Saját karaktereid kezelése' : 'A birodalom összes hőse és kalandora'}
          </p>
        </div>
        <div style={{ display:'flex', gap:12, flexWrap:'wrap', alignItems:'center' }}>
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input className="search-input" placeholder="Keresés..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {user && <button className="btn btn-gold" onClick={() => setFormModal('create')}>+ Új Karakter</button>}
        </div>
      </div>

      {/* Class filter */}
      <div className="char-filter-row">
        {classes.map(cls => (
          <button
            key={cls}
            className={`char-filter-btn ${filterClass === cls ? 'active' : ''}`}
            onClick={() => setFilterClass(cls)}
          >
            {cls === 'all' ? '✦ Mind' : `${CLASS_ICON[cls]} ${cls}`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner"/><span className="loading-text">Betöltés...</span></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">⚔️</div>
          <div className="empty-title">NINCS KARAKTER</div>
          <div className="empty-desc">{search || filterClass !== 'all' ? 'Nincs találat.' : myOnly ? 'Még nem hoztál létre karaktert.' : 'Még nincsenek hősök a birodalomban.'}</div>
          {user && !search && <button className="btn btn-gold" onClick={() => setFormModal('create')}>Karakter létrehozása</button>}
        </div>
      ) : (
        <div className="chars-grid">
          {filtered.map(c => (
            <CharacterCard
              key={c.id}
              char={c}
              isOwner={isOwner(c)}
              isLoggedIn={!!user}
              onView={() => setDetailModal(c)}
              onEdit={() => setFormModal(c)}
              onDelete={() => setDeleteModal(c)}
              onLevelUp={() => handleLevelUp(c.id)}
              onDistribute={() => setLevelUpModal(c)}
            />
          ))}
        </div>
      )}

      {/* Form Modal */}
      {formModal !== null && (
        <CharacterFormModal
          initial={formModal === 'create' ? null : formModal}
          guilds={guilds}
          onClose={() => setFormModal(null)}
          onSaved={() => { setFormModal(null); load() }}
        />
      )}

      {/* Delete Confirm */}
      {deleteModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteModal(null)}>
          <div className="modal-box" style={{ maxWidth:400 }}>
            <div className="modal-title" style={{ color:'#e05050' }}>Karakter Törlése</div>
            <div className="modal-sub">Ez a művelet nem visszavonható</div>
            <p style={{ fontFamily:'var(--font-body)', fontStyle:'italic', color:'var(--text-mid)', fontSize:14, lineHeight:1.7, textAlign:'center' }}>
              Biztosan törölöd <strong style={{color:'var(--gold)'}}>{deleteModal.name}</strong> karakterét?<br/>
              Minden adata elvész.
            </p>
            <div className="confirm-actions">
              <button className="btn btn-ghost" onClick={() => setDeleteModal(null)}>Mégse</button>
              <button className="btn btn-danger" onClick={handleDelete}>✕ Törlés</button>
            </div>
          </div>
        </div>
      )}

      {/* Level-up / distribute modal */}
      {levelUpModal && (
        <LevelUpModal
          char={levelUpModal}
          onDistribute={(dist) => handleDistribute(levelUpModal.id, dist)}
          onClose={() => setLevelUpModal(null)}
        />
      )}

      {/* Detail Modal */}
      {detailModal && (
        <CharacterDetailModal
          char={detailModal}
          onClose={() => setDetailModal(null)}
        />
      )}
    </div>
  )
}

// ── Character Card ──────────────────────────────────────────────
function CharacterCard({ char: c, isOwner, isLoggedIn, onView, onEdit, onDelete, onLevelUp, onDistribute }) {
  const totalStats = (c.strength||0)+(c.intelligence||0)+(c.dexterity||0)+(c.vitality||0)+(c.wisdom||0)+(c.luck||0)
  const pct = Math.min(100, (c.level / 100) * 100)
  const color = CLASS_COLOR[c.charClass] || '#c9a84c'

  return (
    <div className="char-card card">
      <div className="char-card-top" style={{ '--cls-color': color }}>
        <div className="char-class-badge">
          <span className="char-class-icon">{CLASS_ICON[c.charClass] || '❓'}</span>
          <span className="char-class-name">{c.charClass}</span>
        </div>
        {c.skillPoints > 0 && (
          <div className="char-sp-badge" onClick={onDistribute} title="Oszd el a skill pontokat!">
            ⚡ {c.skillPoints} pont
          </div>
        )}
      </div>

      <div className="char-card-body">
        <div className="char-name">{c.name}</div>
        {c.guildName && <div className="char-guild">🛡 {c.guildName}</div>}

        <div className="char-level-row">
          <span className="char-level-label">Szint</span>
          <span className="char-level-val">{c.level}<span style={{ fontSize:11, opacity:.5 }}>/100</span></span>
        </div>
        <div className="stat-bar-track" style={{ height:4, marginBottom:14 }}>
          <div className="stat-bar-fill" style={{ width:`${pct}%`, background:`linear-gradient(to right, ${color}88, ${color})` }} />
        </div>

        <div className="char-stats-mini">
          {[
            { k:'ERŐ', v:c.strength },
            { k:'INT', v:c.intelligence },
            { k:'ÜGY', v:c.dexterity },
            { k:'ÉLT', v:c.vitality },
            { k:'BÖL', v:c.wisdom },
            { k:'SZE', v:c.luck },
          ].map(s => (
            <div key={s.k} className="char-stat-chip">
              <span className="chip-key">{s.k}</span>
              <span className="chip-val">{s.v}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="char-card-actions">
        <button className="btn btn-ghost btn-sm" onClick={onView}>👁 Részletek</button>
        {isOwner && <>
          {c.level < 100 && <button className="btn btn-outline btn-sm" onClick={onLevelUp} title="Szintlépés">⬆ Szintlépés</button>}
          {c.skillPoints > 0 && <button className="btn btn-gold btn-sm" onClick={onDistribute}>⚡ Skill</button>}
          <button className="btn btn-ghost btn-sm" onClick={onEdit}>✎</button>
          <button className="btn btn-danger btn-sm" onClick={onDelete}>✕</button>
        </>}
      </div>
    </div>
  )
}