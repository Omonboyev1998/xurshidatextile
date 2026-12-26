process.chdir(import.meta.dirname);
import express from 'express';
import { existsSync } from 'node:fs';
if (existsSync('.env')) process.loadEnvFile('.env');
const { UPLOADS, db } = await import('./src/db.js');
const { default: site, notFound } = await import('./src/site.js');
const { default: admin } = await import('./src/admin.js');

const { runImports } = await import('./src/import.js');

const app = express();
app.disable('x-powered-by'); app.set('trust proxy', 'loopback'); app.set('query parser', 'simple');
app.use((req, res, next) => { res.set({ 'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'", 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin' }); next(); });
app.get('/healthz', (req, res) => { db.prepare('SELECT 1').get(); res.send('ok'); });
app.use('/media', express.static(UPLOADS, { maxAge: '365d', immutable: true, index: false, dotfiles: 'deny', fallthrough: false }));
app.use('/fonts', express.static('public/fonts', { maxAge: '365d', immutable: true }));
app.use(express.static('public', { maxAge: '1h', index: false }));
app.use(express.json({ limit: '64kb' }), express.urlencoded({ extended: false, limit: '1mb', parameterLimit: 3000 }));
app.use('/admin', admin);
app.use(site);
app.use(notFound);
app.use((err, req, res, next) => { const s = err.status >= 400 && err.status < 500 ? err.status : 500; if (s === 500) console.error(err); if (res.headersSent) return next(err); res.status(s).type('text').send(s === 500 ? 'Server error' : 'Bad request'); });
const port = +process.env.PORT || 3000, srv = app.listen(port, process.env.HOST || '127.0.0.1', (e) => { if (e) { console.error(e.message); process.exit(1); } console.log(`Sayt ishlayapti: http://localhost:${port}`); });
runImports().catch((e) => console.error('Import:', e.message));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { srv.close(() => { db.close(); process.exit(0); }); setTimeout(() => process.exit(0), 5000).unref(); });
