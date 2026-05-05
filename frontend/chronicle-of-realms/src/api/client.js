const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// ── Real API client ────────────────────────────────────────────
export const api = {
  get: async (path, token) => {
    const r = await fetch(BASE + path, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!r.ok) throw await r.json()
    return r.json()
  },
  post: async (path, body, token) => {
    const r = await fetch(BASE + path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    })
    if (!r.ok) throw await r.json()
    return r.json()
  },
  put: async (path, body, token) => {
    const r = await fetch(BASE + path, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    })
    if (!r.ok) throw await r.json()
    return r.json()
  },
  delete: async (path, token) => {
    const r = await fetch(BASE + path, {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!r.ok) throw await r.json()
    return r.status === 204 ? null : r.json()
  },
}

// ── Mock store (used when VITE_USE_MOCK=true) ──────────────────
let _guilds = [
  { id: 1, name: 'Ezüst Sárkány', description: 'A birodalom legrégebbi kalandozó szövetsége. Büszkék vagyunk arra, hogy minden kaszt képviselői megtalálják nálunk a helyüket.', foundedDate: '1342-03-15', maxMembers: 50, memberCount: 12 },
  { id: 2, name: 'Hollóköpeny', description: 'Titkos információk gyűjtői és árulói. Nem kérdezzük, mit akarsz tudni – csak fizess.', foundedDate: '1389-11-01', maxMembers: 20, memberCount: 7 },
  { id: 3, name: 'Arany Gárda', description: 'A törvény és rend őrzői. A gyengék védelmezői, a zsarnokok rémálma.', foundedDate: '1200-06-21', maxMembers: 100, memberCount: 34 },
]

let _characters = [
  { id: 1, name: 'Thorn Ashblade', charClass: 'Harcos', level: 23, guildId: 1, guildName: 'Ezüst Sárkány', userId: 1, strength: 42, intelligence: 15, dexterity: 28, vitality: 35, wisdom: 10, luck: 18, skillPoints: 0 },
  { id: 2, name: 'Sylara Moonwhisper', charClass: 'Mágus', level: 31, guildId: 1, guildName: 'Ezüst Sárkány', userId: 2, strength: 8, intelligence: 67, dexterity: 22, vitality: 20, wisdom: 55, luck: 12, skillPoints: 0 },
  { id: 3, name: 'Dusk', charClass: 'Tolvaj', level: 15, guildId: 2, guildName: 'Hollóköpeny', userId: 3, strength: 18, intelligence: 24, dexterity: 51, vitality: 18, wisdom: 14, luck: 33, skillPoints: 0 },
  { id: 4, name: 'Brother Aldric', charClass: 'Papi', level: 8, guildId: 3, guildName: 'Arany Gárda', userId: 1, strength: 20, intelligence: 30, dexterity: 12, vitality: 28, wisdom: 40, luck: 8, skillPoints: 0 },
  { id: 5, name: 'Fern Wildwalker', charClass: 'Druida', level: 19, guildId: null, guildName: null, userId: 2, strength: 22, intelligence: 35, dexterity: 30, vitality: 25, wisdom: 45, luck: 20, skillPoints: 0 },
]

let _users = [
  { id: 1, username: 'admin', email: 'admin@realm.hu', passwordHash: 'admin123' },
  { id: 2, username: 'kalandor', email: 'hero@realm.hu', passwordHash: 'hero123' },
]
let _nextId = { guild: 4, char: 6, user: 3 }

function delay(ms = 300) { return new Promise(r => setTimeout(r, ms)) }
function makeToken(user) { return btoa(JSON.stringify({ id: user.id, username: user.username, exp: Date.now() + 86400000 })) }
function parseToken(t)   { try { return JSON.parse(atob(t)) } catch { return null } }

export const mockApi = {
  // AUTH
  login: async ({ username, password }) => {
    await delay()
    const u = _users.find(u => u.username === username && u.passwordHash === password)
    if (!u) throw { message: 'Hibás felhasználónév vagy jelszó.' }
    const { passwordHash, ...user } = u
    return { token: makeToken(user), user }
  },
  register: async ({ username, email, password }) => {
    await delay()
    if (_users.find(u => u.username === username)) throw { message: 'Ez a felhasználónév már foglalt.' }
    const user = { id: _nextId.user++, username, email }
    _users.push({ ...user, passwordHash: password })
    return { token: makeToken(user), user }
  },
  me: async (token) => {
    await delay(100)
    const p = parseToken(token)
    if (!p || p.exp < Date.now()) throw { message: 'Token lejárt.' }
    const u = _users.find(u => u.id === p.id)
    if (!u) throw { message: 'Felhasználó nem található.' }
    const { passwordHash, ...user } = u
    return user
  },

  // GUILDS
  getGuilds: async () => { await delay(); return [..._guilds] },
  getGuild:  async (id) => { await delay(); const g = _guilds.find(g => g.id === +id); if (!g) throw { message: 'Nem található.' }; return { ...g } },
  createGuild: async (body) => {
    await delay()
    const g = { id: _nextId.guild++, memberCount: 0, ...body }
    _guilds.push(g); return { ...g }
  },
  updateGuild: async (id, body) => {
    await delay()
    const i = _guilds.findIndex(g => g.id === +id); if (i < 0) throw { message: 'Nem található.' }
    _guilds[i] = { ..._guilds[i], ...body }; return { ..._guilds[i] }
  },
  deleteGuild: async (id) => {
    await delay()
    _guilds = _guilds.filter(g => g.id !== +id)
    _characters = _characters.map(c => c.guildId === +id ? { ...c, guildId: null, guildName: null } : c)
  },

  // CHARACTERS
  getCharacters: async (userId) => {
    await delay()
    return userId ? _characters.filter(c => c.userId === userId) : [..._characters]
  },
  getCharacter: async (id) => {
    await delay(); const c = _characters.find(c => c.id === +id); if (!c) throw { message: 'Nem található.' }; return { ...c }
  },
  createCharacter: async (body, userId) => {
    await delay()
    const guild = body.guildId ? _guilds.find(g => g.id === +body.guildId) : null
    const c = { id: _nextId.char++, level: 1, skillPoints: 0, strength: 10, intelligence: 10, dexterity: 10, vitality: 10, wisdom: 10, luck: 10, userId, guildName: guild?.name || null, ...body }
    _characters.push(c); return { ...c }
  },
  updateCharacter: async (id, body) => {
    await delay()
    const i = _characters.findIndex(c => c.id === +id); if (i < 0) throw { message: 'Nem található.' }
    const guild = body.guildId ? _guilds.find(g => g.id === +body.guildId) : null
    _characters[i] = { ..._characters[i], ...body, guildName: guild?.name || _characters[i].guildName }
    return { ..._characters[i] }
  },
  deleteCharacter: async (id) => { await delay(); _characters = _characters.filter(c => c.id !== +id) },
  levelUp: async (id) => {
    await delay()
    const i = _characters.findIndex(c => c.id === +id); if (i < 0) throw { message: 'Nem található.' }
    if (_characters[i].level >= 100) throw { message: 'A karakter elérte a maximális szintet!' }
    _characters[i] = { ..._characters[i], level: _characters[i].level + 1, skillPoints: (_characters[i].skillPoints || 0) + 5 }
    return { ..._characters[i] }
  },
  distributePoints: async (id, distribution) => {
    await delay()
    const i = _characters.findIndex(c => c.id === +id); if (i < 0) throw { message: 'Nem található.' }
    const total = Object.values(distribution).reduce((a, b) => a + b, 0)
    if (total > _characters[i].skillPoints) throw { message: 'Nincs elég pontod!' }
    _characters[i] = {
      ..._characters[i],
      skillPoints: _characters[i].skillPoints - total,
      strength:     (_characters[i].strength     || 0) + (distribution.strength     || 0),
      intelligence: (_characters[i].intelligence || 0) + (distribution.intelligence || 0),
      dexterity:    (_characters[i].dexterity    || 0) + (distribution.dexterity    || 0),
      vitality:     (_characters[i].vitality     || 0) + (distribution.vitality     || 0),
      wisdom:       (_characters[i].wisdom       || 0) + (distribution.wisdom       || 0),
      luck:         (_characters[i].luck         || 0) + (distribution.luck         || 0),
    }
    return { ..._characters[i] }
  },
  getGuildCharacters: async (guildId) => {
    await delay(); return _characters.filter(c => c.guildId === +guildId)
  },
}

// ── Unified hook-friendly service ─────────────────────────────
const USE_MOCK = false // flip to false when backend is ready

export const characterService = {
  getAll:    (token, userId)   => USE_MOCK ? mockApi.getCharacters(userId) : api.get('/characters' + (userId ? `?userId=${userId}` : ''), token),
  getOne:    (token, id)       => USE_MOCK ? mockApi.getCharacter(id)      : api.get(`/characters/${id}`, token),
  create:    (token, body, uid)=> USE_MOCK ? mockApi.createCharacter(body, uid) : api.post('/characters', body, token),
  update:    (token, id, body) => USE_MOCK ? mockApi.updateCharacter(id, body)  : api.put(`/characters/${id}`, body, token),
  remove:    (token, id)       => USE_MOCK ? mockApi.deleteCharacter(id)         : api.delete(`/characters/${id}`, token),
  levelUp:   (token, id)       => USE_MOCK ? mockApi.levelUp(id)                 : api.post(`/characters/${id}/levelup`, {}, token),
  distribute:(token, id, dist) => USE_MOCK ? mockApi.distributePoints(id, dist)  : api.post(`/characters/${id}/distribute`, dist, token),
  getByGuild:(token, guildId)  => USE_MOCK ? mockApi.getGuildCharacters(guildId) : api.get(`/characters?guildId=${guildId}`, token),
}

export const guildService = {
  getAll:  (token)       => USE_MOCK ? mockApi.getGuilds()            : api.get('/guilds', token),
  getOne:  (token, id)   => USE_MOCK ? mockApi.getGuild(id)           : api.get(`/guilds/${id}`, token),
  create:  (token, body) => USE_MOCK ? mockApi.createGuild(body)      : api.post('/guilds', body, token),
  update:  (token, id, b)=> USE_MOCK ? mockApi.updateGuild(id, b)     : api.put(`/guilds/${id}`, b, token),
  remove:  (token, id)   => USE_MOCK ? mockApi.deleteGuild(id)        : api.delete(`/guilds/${id}`, token),
}

export const authService = {
  login:    (creds)           => USE_MOCK ? mockApi.login(creds)              : api.post('/auth/login', creds),
  register: (creds)           => USE_MOCK ? mockApi.register(creds)           : api.post('/auth/register', creds),
  me:       (token)           => USE_MOCK ? mockApi.me(token)                 : api.get('/auth/me', token),
}