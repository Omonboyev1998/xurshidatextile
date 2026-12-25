import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { T as DEFAULTS, LANGS } from './i18n.js';

export const DATA = process.env.DATA_DIR || new URL('../data', import.meta.url).pathname;
export const UPLOADS = join(DATA, 'uploads');
mkdirSync(UPLOADS, { recursive: true });
export const db = new DatabaseSync(join(DATA, 'site.db'));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS items(kind TEXT, id TEXT, sort INTEGER DEFAULT 0, visible INTEGER DEFAULT 1, data TEXT NOT NULL, PRIMARY KEY(kind,id));
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS requests(id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', lang TEXT, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS offers(id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, login TEXT UNIQUE NOT NULL, hash TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, csrf TEXT NOT NULL, expires INTEGER NOT NULL);`);

const row = (r) => r && { ...JSON.parse(r.data), id: r.id, sort: r.sort, visible: !!r.visible };
const q = {
  list: db.prepare('SELECT * FROM items WHERE kind=? ORDER BY sort,id'), one: db.prepare('SELECT * FROM items WHERE kind=? AND id=?'),
  put: db.prepare('INSERT INTO items(kind,id,sort,visible,data) VALUES(?,?,?,?,?) ON CONFLICT(kind,id) DO UPDATE SET sort=excluded.sort,visible=excluded.visible,data=excluded.data'),
  del: db.prepare('DELETE FROM items WHERE kind=? AND id=?'), get: db.prepare('SELECT value FROM settings WHERE key=?'),
  set: db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value'),
};
export const items = {
  all: (kind) => q.list.all(kind).map(row), get: (kind, id) => row(q.one.get(kind, id)),
  put(kind, { id, sort = 0, visible = true, ...data }) { q.put.run(kind, id, Math.trunc(sort) || 0, visible ? 1 : 0, JSON.stringify(data)); }, del: (kind, id) => q.del.run(kind, id),
};
export const setting = (k, d) => { const r = q.get.get(k); return r ? JSON.parse(r.value) : d; };
export const saveSetting = (k, v) => { q.set.run(k, JSON.stringify(v)); cache = null; };

// Matnlar: i18n.js dagi asl matn ustiga paneldan kiritilgan o'zgarishlar qo'yiladi. Kalit ko'rinishi: "steps.0.1"
export const flatten = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [[p + k, v]] : flatten(v, `${p}${k}.`)));
let cache = null;
export function texts(l) {
  if (!cache) {
    cache = structuredClone(DEFAULTS); const over = setting('texts', {});
    for (const x of LANGS) for (const [path, v] of Object.entries(over[x] || {})) { const ks = path.split('.'), last = ks.pop(); const o = ks.reduce((a, k) => (a && Object.hasOwn(a, k) ? a[k] : null), cache[x]); if (o && typeof o[last] === 'string') o[last] = v; }
  }
  return cache[l];
}

// Birinchi ishga tushishda boshlang'ich ma'lumot content/ papkasidan olinadi
if (!setting('seeded')) {
  const dir = new URL('../content/', import.meta.url).pathname, json = (f) => JSON.parse(readFileSync(join(dir, f), 'utf8'));
  db.exec('BEGIN');
  if (existsSync(dir)) {
    for (const f of readdirSync(join(dir, 'products'))) { const { order, ...p } = json('products/' + f); items.put('product', { ...p, sort: order }); }
    json('categories.json').forEach((c, i) => items.put('category', { ...c, sort: (i + 1) * 10 }));
    saveSetting('site', json('settings.json'));
  }
  saveSetting('seeded', true); db.exec('COMMIT');
}
