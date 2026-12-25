import { scrypt, randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { db } from './db.js';

const kdf = promisify(scrypt), OPT = { N: 2 ** 16, r: 8, p: 1, maxmem: 128 * 2 ** 20 }, DAY = 864e5, TTL = 7 * DAY;
const sha = (s) => createHash('sha256').update(s).digest('hex');
export const MIN_PASSWORD = 10;
export async function hash(pw) { const salt = randomBytes(16); return `${salt.toString('hex')}:${(await kdf(pw.normalize(), salt, 32, OPT)).toString('hex')}`; }
export async function verify(pw, stored) { const [s, h] = stored.split(':'); return timingSafeEqual(await kdf(pw.normalize(), Buffer.from(s, 'hex'), 32, OPT), Buffer.from(h, 'hex')); }
const DUMMY = await hash(randomBytes(16).toString('hex')); // login bor-yo'qligi javob vaqtidan bilinmasligi uchun

export const userByLogin = (l) => db.prepare('SELECT * FROM users WHERE login=?').get(String(l).trim().toLowerCase());
export async function setPassword(login, pw) {
  db.prepare('INSERT INTO users(login,hash) VALUES(?,?) ON CONFLICT(login) DO UPDATE SET hash=excluded.hash').run(login.trim().toLowerCase(), await hash(pw));
  db.prepare('DELETE FROM sessions WHERE user_id=(SELECT id FROM users WHERE login=?)').run(login.trim().toLowerCase());
}

// Soddagina cheklov: kalit bo'yicha oynada nechta urinish bo'lgani
const hits = new Map();
setInterval(() => { const n = Date.now(); for (const [k, v] of hits) if (v.until < n) hits.delete(k); }, 6e4).unref();
export function limited(key, max, ms) { const n = Date.now(); let h = hits.get(key); if (!h || h.until < n) hits.set(key, h = { c: 0, until: n + ms }); return ++h.c > max; }
export const forgive = (key) => hits.delete(key);

export async function login(name, pw) { const u = userByLogin(name); const ok = await verify(String(pw), u?.hash || DUMMY); return ok && u ? u : null; }
const cookieName = () => (process.env.NODE_ENV === 'production' ? '__Host-sid' : 'sid');
const cookieOpt = () => ({ httpOnly: true, sameSite: 'lax', path: '/', secure: process.env.NODE_ENV === 'production' });
export function startSession(res, userId) {
  const token = randomBytes(32).toString('base64url');
  db.prepare('DELETE FROM sessions WHERE expires<?').run(Date.now());
  db.prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(sha(token), userId, randomBytes(24).toString('base64url'), Date.now() + TTL);
  res.cookie(cookieName(), token, { ...cookieOpt(), maxAge: TTL });
}
export const cookies = (req) => Object.fromEntries((req.headers.cookie || '').split(';').map((c) => c.trim().split('=')).filter((x) => x.length === 2));
export function session(req) {
  const t = cookies(req)[cookieName()]; if (!t) return null;
  return db.prepare('SELECT s.token,s.csrf,u.id,u.login,u.hash FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?').get(sha(t), Date.now()) || null;
}
export function endSession(req, res) { const s = session(req); if (s) db.prepare('DELETE FROM sessions WHERE token=?').run(s.token); res.clearCookie(cookieName(), cookieOpt()); }
export const csrfOk = (req) => { const a = Buffer.from(String(req.body?._csrf || '')), b = Buffer.from(req.user.csrf); return a.length === b.length && timingSafeEqual(a, b); };
