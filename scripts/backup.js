// Baza va rasmlarning zaxira nusxasi. Oxirgi 14 tasi saqlanadi.
import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { db, DATA, UPLOADS } from '../src/db.js';
const root = process.env.BACKUP_DIR || join(DATA, 'backups'), dir = join(root, new Date().toISOString().slice(0, 19).replace(/:/g, '-'));
mkdirSync(dir, { recursive: true });
db.prepare('VACUUM INTO ?').run(join(dir, 'site.db')); cpSync(UPLOADS, join(dir, 'uploads'), { recursive: true });
for (const d of readdirSync(root).filter((x) => /^\d{4}-\d\d-\d\dT/.test(x)).sort().slice(0, -14)) rmSync(join(root, d), { recursive: true });
console.log('Zaxira nusxa:', dir);
