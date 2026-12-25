const byId = (i) => document.getElementById(i);
let pending = null;
document.addEventListener('submit', (e) => { const f = e.target; if (!f.dataset.confirm || f.dataset.sure) return; e.preventDefault(); pending = f; byId('cft').textContent = f.dataset.confirm; window.HSOverlay.open('#confirm'); });
byId('cfy').onclick = () => { if (pending) { pending.dataset.sure = '1'; pending.requestSubmit(); } };
if (byId('addColour')) {
  byId('addColour').onclick = () => { byId('colours').append(byId('colourT').content.cloneNode(true)); byId('colours').lastElementChild.querySelector('[name=cname]').focus(); };
  byId('colours').onclick = (e) => { const b = e.target.closest('[data-del]'); if (b) b.closest('[data-row]').remove(); };
}
// Saqlanmagan o'zgarish bilan sahifadan chiqib ketishdan ogohlantirish
let dirty = false;
document.addEventListener('input', () => { dirty = true; }); document.addEventListener('submit', (e) => { if (!e.defaultPrevented) dirty = false; });
addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });
