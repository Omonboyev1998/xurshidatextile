const $ = (i) => document.getElementById(i), $$ = (s) => [...document.querySelectorAll(s)];
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch { /* xotira yopiq */ } } };
const D = $('data') ? JSON.parse($('data').textContent) : {};
let list = store.get('xt-quote', []); if (!Array.isArray(list)) list = [];
const badge = () => { $('qn').textContent = list.length; $('qn').hidden = !list.length; };
badge();
for (const a of $$('[data-lang]')) a.addEventListener('click', () => store.set('xt-lang', a.dataset.lang));
addEventListener('click', (e) => { const d = document.querySelector('.lang[open]'); if (d && !d.contains(e.target)) d.open = false; });

/* Bosh sahifadagi to'qima yulduz */
if ($('knit')) {
  const petal = (x, y, k) => { x = Math.abs(x); y = Math.abs(y); const m = Math.max(x, y), n = Math.min(x, y); return n > 0 && n <= k && n < m && m <= n + k; };
  const draw = () => {
    const cv = $('knit'), W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
    const dp = Math.min(devicePixelRatio || 1, 2), phone = W <= 760; cv.width = W * dp; cv.height = H * dp;
    const g = cv.getContext('2d'); g.scale(dp, dp);
    const cw = phone ? 9 : Math.max(10, Math.min(18, W / 86)), ch = cw * 0.84, cols = Math.ceil(W / cw) + 1, rows = Math.ceil(H / ch) + 2;
    const k = phone ? 7 : Math.max(5, Math.min(10, Math.floor((H / ch - 13) / 4))), R = 2 * k, cx = Math.round((phone ? W * 0.5 : W * 0.765) / cw), cy = phone ? Math.round((H - 155) / ch) : Math.round(rows / 2) - 1;
    const tile = (c) => { const t = document.createElement('canvas'); t.width = Math.ceil(cw * dp); t.height = Math.ceil(ch * 1.75 * dp); const q = t.getContext('2d'); q.scale(dp, dp);
      for (const s of [-1, 1]) { q.save(); q.translate(cw / 2 + s * cw * 0.245, ch * 0.86); q.rotate(s * 0.42); q.beginPath(); q.ellipse(0, 0, cw * 0.235, ch * 0.78, 0, 0, 7); q.fillStyle = c; q.fill(); q.lineWidth = cw * 0.07; q.strokeStyle = 'rgba(8,10,40,.38)'; q.stroke(); q.beginPath(); q.ellipse(-cw * 0.05, -ch * 0.08, cw * 0.07, ch * 0.5, 0, 0, 7); q.fillStyle = 'rgba(255,255,255,.2)'; q.fill(); q.restore(); } return t; };
    const tiles = ['#2444c4', '#ffffff', '#f9c3d2'].map(tile);
    const at = (x, y) => { const a = Math.abs(x), b = Math.abs(y); if (petal(x, y, k)) return 1;
      if (Math.abs(a - (R - 1)) + Math.abs(b - (R - 1)) <= 3 && Math.abs(a - (R - 1)) + Math.abs(b - (R - 1)) !== 1) return 2;
      const e = b - R - 2; if (e === 0 || e === 6) return 1; if (e > 0 && e < 6) return Math.abs((((x % 8) + 8) % 8) - 4) + Math.abs(e - 3) <= 2 ? 2 : 0;
      return a > R + 1 && b <= R && petal(((x + 5 * (2 * R + 4) + R + 2) % (2 * R + 4)) - (R + 2), y, k) ? 1 : 0; };
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = c * cw, y = r * ch - ch * 0.4, f = Math.max(0, Math.min(1, phone ? (y - (H - 312)) / 45 : (x - W * 0.5) / (W * 0.12))); if (!f) continue; g.globalAlpha = f; g.drawImage(tiles[at(c - cx, r - cy)], x, y, cw + 0.3, ch * 1.75); }
  };
  new ResizeObserver(draw).observe($('knit'));
}

/* Katalog filtri */
if ($('grid')) {
  const cards = $$('#grid .card'), chips = $$('#chips button');
  const show = (c) => { if (!chips.some((b) => b.dataset.c === c)) c = ''; const q = $('find').value.trim().toLowerCase(); let n = 0;
    for (const b of chips) b.setAttribute('aria-pressed', b.dataset.c === c);
    for (const x of cards) { x.hidden = !!((c && x.dataset.cat !== c) || (q && !x.dataset.find.includes(q))); if (!x.hidden) n++; } $('none').hidden = n > 0; };
  const now = () => location.hash.slice(1);
  $('chips').onclick = (e) => { const b = e.target.closest('button'); if (b) { history.replaceState(null, '', '#' + b.dataset.c); show(b.dataset.c); } };
  $('find').oninput = () => show(now()); addEventListener('hashchange', () => show(now())); show(now());
}

/* Mahsulot sahifasi */
if ($('add')) {
  const paint = () => { const c = document.querySelector('[name=colour]:checked'); if (c) $('views').style.setProperty('--c', c.dataset.hex); };
  paint(); $('add').addEventListener('change', paint);
  $('add').onsubmit = (e) => { e.preventDefault(); const colour = document.querySelector('[name=colour]:checked')?.value || '', size = $('size')?.value || ($('size') ? D.mixed : ''), q = Math.max(1, Math.round(+$('qty').value) || 1);
    list = store.get('xt-quote', []); const x = list.find((i) => i.id === D.id && i.colour === colour && i.size === size); if (x) x.q += q; else list.push({ id: D.id, name: D.name, unit: D.unit, colour, size, q });
    store.set('xt-quote', list); badge(); $('done').querySelector('span').textContent = D.added.replace('{n}', list.length); $('done').hidden = false; };
}

/* So'rov sahifasi */
if ($('rfq')) {
  const T = D.t, F = ['note', 'company', 'contact', 'country', 'date', 'label'], say = (m) => { $('msg').textContent = m; $('msg').hidden = !m; };
  const el = (n, p, ...k) => { const e = Object.assign(document.createElement(n), p); e.append(...k); return e; };
  const detail = (i) => [i.colour, i.size].filter(Boolean).join(', ');
  const text = () => { const L = [`${T.msg}: Xurshida textile`]; list.forEach((i, n) => L.push(`${n + 1}. ${i.name}${detail(i) ? ` (${detail(i)})` : ''}: ${i.q} ${i.unit}`));
    for (const f of F) { const v = $(f).value.trim(); if (v) L.push(f === 'note' ? v : `${$(f).closest('label').firstChild.textContent}: ${v}`); } return L.join('\n'); };
  const ready = () => list.length || $('note').value.trim();
  const sync = () => { const s = encodeURIComponent(text()); for (const a of $$('[data-send]')) { const h = a.dataset.send; a.href = h.startsWith('mailto:') ? `${h}?subject=${encodeURIComponent(T.msg)}&body=${s}` : `${h}?text=${s}`; } };
  const draw = () => { $('empty').hidden = list.length > 0; badge(); $('items').replaceChildren(...list.map((i, n) => {
    const q = el('input', { type: 'number', min: 1, value: i.q, inputMode: 'numeric', ariaLabel: `${T.quantity}, ${i.unit}` }); q.oninput = () => { i.q = Math.max(1, Math.round(+q.value) || 1); store.set('xt-quote', list); sync(); };
    const b = el('button', { type: 'button', textContent: T.remove }); b.onclick = () => { list.splice(n, 1); store.set('xt-quote', list); draw(); };
    return el('div', { className: 'item' }, el('div', {}, el('b', { textContent: i.name }), el('small', { textContent: `${detail(i)}${detail(i) ? ', ' : ''}${i.unit}` })), q, b); })); sync(); };
  draw(); $('rfq').addEventListener('input', () => { say(''); sync(); });
  for (const a of $$('[data-send]')) a.addEventListener('click', (e) => { if (!ready()) { e.preventDefault(); say(T.needMore); } });
  $('copy').onclick = async () => { if (!ready()) return say(T.needMore); try { await navigator.clipboard.writeText(text()); say(T.copied); } catch { $('preview').textContent = text(); $('preview').hidden = false; say(T.copyFail); } };
  $('rfq').onsubmit = async (e) => { e.preventDefault(); if (!ready()) return say(T.needMore); if (!D.endpoint) return; const b = e.submitter; if (b) b.disabled = true;
    try { const r = await fetch(D.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ subject: T.msg, contact: $('contact').value, message: text() }) }); if (!r.ok) throw 0; say(T.sent); list = []; store.set('xt-quote', list); draw(); } catch { say(T.sendFail); } if (b) b.disabled = false; };
}
