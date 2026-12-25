// Shablonlar: html`...` ichiga qo'yilgan har bir qiymat avtomatik himoyalanadi (escape).
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const out = (v) => (v == null || v === false || v === true ? '' : v instanceof Raw ? v.s : Array.isArray(v) ? v.map(out).join('') : esc(v));
export const html = (s, ...v) => new Raw(s.reduce((a, x, i) => a + x + (i < v.length ? out(v[i]) : ''), ''));
export const raw = (s) => new Raw(s);
export const jsonScript = (attrs, o) => raw(`<script ${attrs}>${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`);
export const icon = (n, c = 'size-5') => raw(`<span class="icon-[tabler--${n}] ${c}" aria-hidden="true"></span>`);
