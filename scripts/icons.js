// Shablonlarda ishlatilgan ikonkalarni topib, Tailwind uchun ro'yxat yozadi (npm run css ichida ishlaydi)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const set = JSON.parse(readFileSync('node_modules/@iconify-json/tabler/icons.json', 'utf8')), src = readdirSync('src').filter((f) => /^(site|admin)\.js$/.test(f)).map((f) => readFileSync('src/' + f, 'utf8')).join('\n');
const direct = [...src.matchAll(/icon\('([a-z0-9-]+)'/g)].map((m) => m[1]), missing = direct.filter((n) => !set.icons[n] && !set.aliases?.[n]);
if (missing.length) { console.error('Tabler to‘plamida yo‘q ikonka:', missing.join(', ')); process.exit(1); }
const lists = ['calendar', 'users', 'building-factory-2', 'package', 'clock', 'needle-thread', 'message-2', 'file-invoice', 'shirt', 'ruler-measure', 'truck-delivery', 'files', 'credit-card', 'check', 'brand-telegram', 'brand-whatsapp', 'brand-instagram', 'mail', 'layout-dashboard', 'inbox', 'category', 'language', 'settings', 'user-cog', 'file-dollar', 'clipboard-list'];
const bad = lists.filter((n) => !set.icons[n] && !set.aliases?.[n]); if (bad.length) { console.error('Yo‘q:', bad.join(', ')); process.exit(1); }
writeFileSync('assets/icons.txt', [...new Set([...direct, ...lists])].sort().map((n) => `icon-[tabler--${n}]`).join('\n') + '\n');
