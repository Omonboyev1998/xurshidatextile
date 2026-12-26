// content/import/*.json dagi mahsulotlarni bazaga bir marta qo'shadi. Mavjud yozuvlar hech qachon o'zgartirilmaydi:
// bir xil manzilli mahsulot yoki bo'lim bo'lsa, o'tkazib yuboriladi. Faqat tahrirlanmagan namunalar yashiriladi.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { db, items, setting, saveSetting, UPLOADS } from './db.js';
import { saveImage } from './images.js';

const DIR = join(import.meta.dirname, '../content/import');
export async function runImports() {
  if (!existsSync(DIR)) return;
  for (const f of readdirSync(DIR).filter((x) => x.endsWith('.json')).sort()) {
    const pack = JSON.parse(readFileSync(join(DIR, f), 'utf8')); if (setting(pack.key)) continue;
    const files = [], fresh = [];
    try {
      for (const p of pack.products) {
        if (items.get('product', p.id)) continue; const photos = [];
        for (const ph of p.photos) { const n = randomBytes(12).toString('hex') + '.webp'; await saveImage(readFileSync(join(DIR, 'photos', ph)), UPLOADS, n); photos.push(n); files.push(n); }
        fresh.push({ ...p, photos });
      }
      db.exec('BEGIN');
      for (const c of pack.categories) if (!items.get('category', c.id)) items.put('category', c);
      for (const p of fresh) items.put('product', p);
      for (const p of items.all('product')) if (p.sample && p.visible && !p.photos?.length) items.put('product', { ...p, visible: false });
      saveSetting(pack.key, new Date().toISOString()); db.exec('COMMIT');
      console.log(`Import ${f}: ${fresh.length} ta mahsulot qo‘shildi`);
    } catch (e) {
      if (db.isTransaction) db.exec('ROLLBACK');
      await Promise.allSettled(files.flatMap((n) => [n, 's-' + n].map((x) => unlink(join(UPLOADS, x)))));
      console.error(`Import ${f} bajarilmadi, keyingi ishga tushishda qayta uriniladi:`, e.message);
    }
  }
}
