// Yuklangan rasmni ikki o'lchamli WebP qiladi. Odatda sharp ishlaydi; protsessori eski (x86-64-v2 siz)
// VPS'larda sharp yuklanmaydi, shunda Ubuntu'ning libvips-tools paketidagi vipsthumbnail ishlatiladi.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { randomBytes } from 'node:crypto';
import { readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const run = promisify(execFile);
const sharp = process.env.NO_SHARP ? null : await import('sharp').then((m) => m.default, () => null);
if (!sharp) console.log('Rasmlar vipsthumbnail bilan qayta ishlanadi (sharp bu protsessorda ishlamaydi)');

function kind(b) {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
}

// buf -> dir/<name> (1600 px gacha) va dir/s-<name> (640 px gacha)
export async function saveImage(buf, dir, name) {
  const ext = kind(buf); if (!ext) throw Object.assign(new Error('Rasm o‘qilmadi. JPG, PNG yoki WebP yuklang.'), { user: true });
  const sizes = [[name, 1600, 84], ['s-' + name, 640, 80]], tmp = join(dir, `.tmp-${randomBytes(8).toString('hex')}`), src = `${tmp}.${ext}`;
  try {
    if (!sharp) await writeFile(src, buf);
    for (const [n, px, q] of sizes) {
      const out = `${tmp}-${px}.webp`;
      if (sharp) await sharp(buf, { limitInputPixels: 8e7 }).rotate().resize(px, px, { fit: 'inside', withoutEnlargement: true }).webp({ quality: q }).toFile(out);
      else await run('vipsthumbnail', [src, '--size', `${px}x${px}>`, '-o', `${out}[Q=${q}]`], { timeout: 60000, env: { ...process.env, VIPS_CONCURRENCY: '1' } });
      await rename(out, join(dir, n));
    }
  } catch (e) {
    await Promise.allSettled(sizes.map(([n]) => unlink(join(dir, n))));
    console.error('Rasm qayta ishlanmadi:', e.message);
    if (e.code === 'ENOENT' && e.syscall?.startsWith('spawn')) throw Object.assign(new Error('Serverda rasm dasturi yo‘q. VPS’da yozing: sudo apt install libvips-tools'), { user: true });
    throw Object.assign(new Error('Rasm o‘qilmadi. Boshqa JPG, PNG yoki WebP faylni sinab ko‘ring.'), { user: true });
  } finally { await Promise.allSettled([src, ...sizes.map((s) => `${tmp}-${s[1]}.webp`)].map((f) => unlink(f))); }
}

// Hujjatlar uchun: saqlangan WebP rasmdan oq fonli JPEG va uning o'lchami
export async function toJpeg(file, px = 1400) {
  let jpg;
  if (sharp) jpg = await sharp(file).resize(px, px, { fit: 'inside', withoutEnlargement: true }).flatten({ background: '#fff' }).jpeg({ quality: 82 }).toBuffer();
  else { const out = `${file}.${randomBytes(6).toString('hex')}.jpg`; try { await run('vipsthumbnail', [file, '--size', `${px}x${px}>`, '-o', `${out}[Q=82,background=255]`], { timeout: 60000, env: { ...process.env, VIPS_CONCURRENCY: '1' } }); jpg = await readFile(out); } finally { await unlink(out).catch(() => {}); } }
  for (let i = 2; i < jpg.length - 9;) { const m = jpg[i + 1], n = jpg.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return { jpg, h: jpg.readUInt16BE(i + 5), w: jpg.readUInt16BE(i + 7) }; i += 2 + n; }
  throw new Error('JPEG o‘lchami topilmadi');
}
