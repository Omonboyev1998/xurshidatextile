const $ = (i) => document.getElementById(i), $$ = (s) => [...document.querySelectorAll(s)];
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* xotira yopiq */ } } };
const load = () => { const l = store.get('xt-quote', []); return Array.isArray(l) ? l : []; };
let list = load();
const badge = () => { $('qn').textContent = list.length; $('qn').hidden = !list.length; };
badge();

if ($('knit')) {
  const petal = (x, y, k) => { x = Math.abs(x); y = Math.abs(y); const m = Math.max(x, y), n = Math.min(x, y); return n > 0 && n <= k && n < m && m <= n + k; };
  const draw = () => {
    const cv = $('knit'), W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
    const dp = Math.min(devicePixelRatio || 1, 2); cv.width = W * dp; cv.height = H * dp; const g = cv.getContext('2d'); g.scale(dp, dp);
    const cw = Math.max(7, W / 45), ch = cw * 0.84, cols = Math.ceil(W / cw) + 1, rows = Math.ceil(H / ch) + 2, k = 8, R = 16, cx = Math.floor(W / cw / 2), cy = Math.round(rows / 2) - 1;
    const tile = (c) => { const t = document.createElement('canvas'); t.width = Math.ceil(cw * dp); t.height = Math.ceil(ch * 1.75 * dp); const q = t.getContext('2d'); q.scale(dp, dp);
      for (const s of [-1, 1]) { q.save(); q.translate(cw / 2 + s * cw * 0.245, ch * 0.86); q.rotate(s * 0.42); q.beginPath(); q.ellipse(0, 0, cw * 0.235, ch * 0.78, 0, 0, 7); q.fillStyle = c; q.fill(); q.lineWidth = cw * 0.07; q.strokeStyle = 'rgba(8,10,40,.38)'; q.stroke(); q.beginPath(); q.ellipse(-cw * 0.05, -ch * 0.08, cw * 0.07, ch * 0.5, 0, 0, 7); q.fillStyle = 'rgba(255,255,255,.2)'; q.fill(); q.restore(); } return t; };
    const tiles = ['#2444c4', '#ffffff', '#f9c3d2'].map(tile);
    const at = (x, y) => { const a = Math.abs(x), b = Math.abs(y); if (petal(x, y, k)) return 1; const d = Math.abs(a - (R - 1)) + Math.abs(b - (R - 1)); if (d <= 3 && d !== 1) return 2;
      const e = b - R - 2; if (e === 0 || e === 6) return 1; if (e > 0 && e < 6) return Math.abs((((x % 8) + 8) % 8) - 4) + Math.abs(e - 3) <= 2 ? 2 : 0; return a > R + 1 && b <= R && petal(a - (2 * R + 4), y, k) ? 1 : 0; };
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) g.drawImage(tiles[at(c - cx, r - cy)], c * cw, r * ch - ch * 0.4, cw + 0.3, ch * 1.75);
  };
  new ResizeObserver(draw).observe($('knit'));
}

if ($('grid')) {
  const cards = $$('#grid > a'), chips = $$('#chips button'), now = () => location.hash.slice(1);
  const show = (c) => { if (!chips.some((b) => b.dataset.c === c)) c = ''; const q = $('find').value.trim().toLowerCase(); let n = 0;
    for (const b of chips) { const on = b.dataset.c === c; b.setAttribute('aria-pressed', on); b.classList.toggle('btn-soft', !on); }
    for (const x of cards) { x.hidden = !!((c && x.dataset.cat !== c) || (q && !x.dataset.find.includes(q))); if (!x.hidden) n++; } $('none').hidden = n > 0; };
  $('chips').onclick = (e) => { const b = e.target.closest('button'); if (b) { history.replaceState(null, '', '#' + b.dataset.c); show(b.dataset.c); } };
  $('find').oninput = () => show(now()); addEventListener('hashchange', () => show(now())); show(now());
}

if ($('add')) {
  const F = $('add'), item = JSON.parse(F.dataset.item), paint = () => { const c = F.querySelector('[name=colour]:checked'); if (c) $('views').style.setProperty('--c', c.dataset.hex); };
  paint(); F.addEventListener('change', paint);
  F.onsubmit = (e) => { e.preventDefault(); const colour = F.querySelector('[name=colour]:checked')?.value || '', size = $('size') ? $('size').value || F.dataset.mixed : '', q = Math.max(1, Math.round(+$('qty').value) || 1);
    list = load(); const x = list.find((i) => i.id === item.id && i.colour === colour && i.size === size); if (x) x.q += q; else list.push({ ...item, colour, size, q });
    store.set('xt-quote', list); badge(); $('done').querySelector('span').textContent = F.dataset.added.replace('{n}', list.length); $('done').hidden = false; };
}

if ($('rfq')) {
  const F = $('rfq'), T = JSON.parse(F.dataset.t), ids = ['company', 'contact', 'country', 'date', 'label'];
  const say = (m, ok) => { const e = $('msg'); e.textContent = m; e.hidden = !m; e.classList.toggle('alert-success', !!ok); e.classList.toggle('alert-error', !ok); };
  const el = (n, p, ...k) => { const e = Object.assign(document.createElement(n), p); e.append(...k); return e; }, detail = (i) => [i.colour, i.size].filter(Boolean).join(', ');
  const text = () => [`${T.msg}: Xurshida textile`, ...list.map((i, n) => `${n + 1}. ${i.name}${detail(i) ? ` (${detail(i)})` : ''}: ${i.q} ${i.unit}`), $('note').value.trim(), ...ids.map((f) => { const v = $(f).value.trim(); return v && `${F.querySelector(`[for=${f}]`).textContent.replace(' *', '')}: ${v}`; })].filter(Boolean).join('\n');
  const ready = () => list.length || $('note').value.trim();
  const sync = () => { for (const a of $$('[data-send]')) a.href = `${a.dataset.send}?text=${encodeURIComponent(text())}`; };
  const draw = () => { $('empty').hidden = list.length > 0; badge(); $('items').replaceChildren(...list.map((i, n) => {
    const q = el('input', { type: 'number', min: 1, value: i.q, className: 'input w-28', inputMode: 'numeric', ariaLabel: `${T.quantity}, ${i.unit}` }); q.oninput = () => { i.q = Math.max(1, Math.round(+q.value) || 1); store.set('xt-quote', list); sync(); };
    const b = el('button', { type: 'button', className: 'btn btn-text btn-error btn-square', ariaLabel: `${T.remove}: ${i.name}`, title: T.remove }, el('span', { className: 'icon-[tabler--trash] size-5' })); b.onclick = () => { list.splice(n, 1); store.set('xt-quote', list); draw(); };
    return el('div', { className: 'border-base-300 flex flex-wrap items-center gap-3 border-b py-3' }, el('div', { className: 'me-auto min-w-40' }, el('b', { textContent: i.name }), el('div', { className: 'text-sm', textContent: `${detail(i)}${detail(i) ? ', ' : ''}${i.unit}` })), q, b); })); sync(); };
  draw(); F.addEventListener('input', () => { say(''); sync(); });
  for (const a of $$('[data-send]')) a.addEventListener('click', (e) => { if (!ready()) { e.preventDefault(); say(T.needMore); } });
  $('copy').onclick = async () => { if (!ready()) return say(T.needMore); try { await navigator.clipboard.writeText(text()); say(T.copied, 1); } catch { $('preview').textContent = text(); $('preview').hidden = false; say(T.copyFail); } };
  F.onsubmit = async (e) => { e.preventDefault(); if (!ready()) { $('note').focus(); return say(T.needMore); } if ($('contact').value.trim().length < 5) { $('contact').focus(); return say(T.needContact); }
    const b = F.querySelector('button:not([type])'); b.disabled = true;
    try { const r = await fetch('/api/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang: document.documentElement.lang, items: list, note: $('note').value, website: $('website').value, ...Object.fromEntries(ids.map((f) => [f, $(f).value])) }) });
      if (r.ok) { const { id } = await r.json(); list = []; store.set('xt-quote', list); F.reset(); draw(); say(T.sent.replace('{n}', id), 1); } else say(r.status === 429 ? T.tooMany : T.sendFail);
    } catch { say(T.sendFail); } b.disabled = false; };
}
