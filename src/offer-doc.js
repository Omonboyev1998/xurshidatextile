// Eksport tijorat taklifi: 1-bet inglizcha, keyin ruscha, oxirida mahsulot suratlari. PDF va Word.
import PDFDocument from 'pdfkit';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, VerticalAlign, ImageRun, PageBreak, TabStopType, TableLayoutType } from 'docx';
import { join } from 'node:path';

const FONT = join(import.meta.dirname, '../assets/fonts/LiberationSerif-');
export const FORMS = { '': ['Tanlanmagan'], llc: ['MChJ (LLC / ООО)', 'LLC', 'limited liability company', 'ООО', 'общество с ограниченной ответственностью'], pe: ['Xususiy korxona (PE / ЧП)', 'PE', 'private enterprise', 'ЧП', 'частное предприятие'], fe: ['Oilaviy korxona (FE / СП)', 'FE', 'family enterprise', 'СП', 'семейное предприятие'], ie: ['Yakka tartibdagi tadbirkor (IE / ИП)', 'IE', 'individual entrepreneur', 'ИП', 'индивидуальный предприниматель'] };
export const GRADES = { '': ['–', '', ''], h: ['Oliy', 'Highest', 'Высший'], 1: ['1-nav', '1st', '1-й'], 2: ['2-nav', '2nd', '2-й'] };
const UNIT = { pc: ['Pieces', 'pcs', 'Штука', 'шт.'], pair: ['Pair', 'pairs', 'Пара', 'пар'], kg: ['Kilogram', 'kg', 'Килограмм', 'кг'], m: ['Metre', 'm', 'Метр', 'м'] };
const L = {
  en: { i: 0, name: 'Name of enterprise:', title: 'Commercial offer for the supply of products for foreign buyers', info: 'Company information:', list: 'Product List:', cols: ['№', 'Product name', 'HS Code', 'Grade/Type/ Class', 'Unit of measurement', 'Total amount offered for delivery', 'Unit price (USD)'], neg: 'negotiable', fields: [['cert', 'Availability of the appropriate certificate:'], ['target', 'Target Export Countries:'], ['benefits', 'Benefits:'], ['packaging', 'Packaging:'], ['delivery', 'Terms of delivery of goods:'], ['payment', 'Terms of payment:']], boss: 'Supervisor', contacts: 'Contacts:', address: 'Address:', tel: 'Tel:', person: 'The contact person', photos: 'Product photos' },
  ru: { i: 2, name: 'Наименование предприятия:', title: 'Коммерческое предложение на поставку продукции для зарубежных покупателей', info: 'Информация о компании:', list: 'Перечень производимой продукции:', cols: ['№', 'Наименование продукции', 'Код ТН ВЭД', 'Сорт/Тип/ Класс', 'Единица измерения', 'Общий объем, предлагаемый на поставку', 'Цена за единицу (USD)'], neg: 'договорная', fields: [['cert', 'Наличие соответствующего сертификата:'], ['target', 'Целевые страны экспорта:'], ['benefits', 'Преимущества:'], ['packaging', 'Упаковка:'], ['delivery', 'Условия поставки товара:'], ['payment', 'Условия оплаты:']], boss: 'Руководитель', contacts: 'Контакты:', address: 'Адрес:', tel: 'Тел:', person: 'Контактное лицо', photos: 'Фотографии продукции' },
};
const AGENCY = ['(Қўшимча маълумотлар учун: тел. 71252-15-87 regional@epauzb.uz, +99871 252-17-04 partnership@epauzb.uz Экспортни рағбатлантириш агентлиги)'];
const W = [24, 122, 62, 58, 78, 92, 69]; // ustunlar, jami 505 pt

function view(o, l) {
  const t = L[l], c = o.common, f = FORMS[c.form] || FORMS[''], s = l === 'en' ? 'En' : 'Ru', num = (n) => new Intl.NumberFormat(l, { maximumFractionDigits: 4 }).format(n), [y, m, d] = o.date.split('-');
  return { t, date: `${d}.${m}.${y}`, name: `(“${c['name' + s]}”${f[t.i + 1] ? ' ' + f[t.i + 1] : ''})`, quoted: `«${c['name' + s]}»`, form: f[t.i + 2] ? ` (${f[t.i + 2]})` : '',
    rows: o.items.map((x, i) => { const u = UNIT[x.unit] || UNIT.pc; return [String(i + 1), x['name' + s] || x.nameEn, x.hs || '', (GRADES[x.grade] || GRADES[''])[t.i ? 2 : 1], u[t.i], x.amount ? `${num(x.amount)} ${u[t.i + 1]}` : t.neg, x.price ? num(x.price) : t.neg]; }),
    fields: t.fields.map(([k, n]) => [n, c[k + s] || '']), boss: c['boss' + s] || '', address: c['address' + s] || '', phones: [c.phone, c.phone2].filter(Boolean), email: c.email || '', web: c.web || '', person: c['person' + s] || '' };
}

export function offerPdf(o, photos) {
  return new Promise((ok, no) => {
    const doc = new PDFDocument({ size: 'A4', margins: { top: 40, bottom: 36, left: 45, right: 45 }, info: { Title: 'Commercial offer', Author: o.common.nameEn } }), out = [];
    doc.on('data', (b) => out.push(b)).on('end', () => ok(Buffer.concat(out))).on('error', no);
    const F = { r: 'Regular', b: 'Bold', i: 'Italic', bi: 'BoldItalic' }; for (const k in F) doc.registerFont(k, `${FONT}${F[k]}.ttf`);
    const X = 45, FW = 505, bottom = () => doc.page.height - 36, need = (h) => { if (doc.y + h > bottom()) { doc.addPage(); doc.x = X; } };
    const pair = (a, b, opt = {}) => { doc.font('b').text(a + (b ? ' ' : ''), X, doc.y, { width: FW, continued: !!b, ...opt }); if (b) doc.font(opt.f || 'r').text(b, { underline: false, ...opt }); };
    ['en', 'ru'].forEach((l, n) => {
      if (n) doc.addPage(); const v = view(o, l), t = v.t; doc.fontSize(12).fillColor('#000');
      doc.font('bi').text(v.date, X, 48, { width: FW, align: 'right' });
      // Nomi: qalin va tagi chizilgan yozuv, keyin qiya nom, birga markazda
      doc.font('b'); const w1 = doc.widthOfString(t.name + ' '); doc.font('i'); const w2 = doc.widthOfString(v.name);
      if (w1 + w2 < FW) { const x = X + (FW - w1 - w2) / 2, y = 66; doc.font('b').text(t.name, x, y, { underline: true, lineBreak: false }); doc.font('i').text(v.name, x + w1, y, { lineBreak: false }); doc.y = 82; } else { doc.font('b').text(t.name, X, 66, { width: FW, align: 'center', underline: true }); doc.font('i').text(v.name, { width: FW, align: 'center' }); }
      doc.y += 38; doc.font('b').fontSize(13).text(t.title, X, doc.y, { width: FW, align: 'center', underline: true }); doc.fontSize(12); doc.y += 24;
      doc.font('b').text(t.info + ' ', X, doc.y, { width: FW, continued: true }); doc.font('i').text(v.quoted, { continued: true }); doc.font('r').text(v.form || ' ');
      doc.y += 10; doc.font('b').text(t.list, X); doc.y += 8;
      const row = (cells, head) => { const font = (i) => doc.font(head ? 'b' : 'r').fontSize(head ? 10 : 10.5), h = Math.max(head ? 30 : 24, ...cells.map((c, i) => { font(i); return doc.heightOfString(c || ' ', { width: W[i] - 8, align: 'center' }) + 9; }));
        if (!head && doc.y + h > bottom()) { doc.addPage(); row(t.cols, true); }
        const y = doc.y; let x = X; cells.forEach((c, i) => { doc.rect(x, y, W[i], h).lineWidth(0.7).stroke('#000'); font(i); const th = doc.heightOfString(c || ' ', { width: W[i] - 8 }); doc.fillColor('#000').text(c, x + 4, y + (h - th) / 2 + 1, { width: W[i] - 8, align: 'center' }); x += W[i]; }); doc.y = y + h; doc.x = X; };
      row(t.cols, true); v.rows.forEach((r) => row(r));
      doc.fontSize(12); doc.y += 14; for (const [a, b] of v.fields) { need(16); pair(a, b); }
      need(98); doc.y += 34; const y = doc.y; doc.font('b').text(t.boss, X, y, { width: 150 }); doc.text(v.boss, X + 270, y, { width: FW - 270, align: 'right' }); doc.y = Math.max(doc.y, y + 14) + 44;
      need(130); doc.font('b').text(t.contacts, X, doc.y); const line = (s) => doc.font('r').text(s, X, doc.y, { width: FW });
      line(`${t.address} ${v.address}`); v.phones.forEach((p, i) => (i ? doc.text(p, X + 26, doc.y, { width: FW - 26 }) : line(`${t.tel} ${p}`))); if (!v.phones.length) line(t.tel); line(`E-mail: ${v.email}`); line(`Web: ${v.web}`);
      doc.y += 12; pair(t.person, v.person); if (o.agency) { need(50); doc.y += 16; doc.font('b').fontSize(11).text(AGENCY[0], X, doc.y, { width: FW, align: 'justify' }); }
    });
    photos.forEach((p, i) => { if (i % 2 === 0) doc.addPage(); const top = 45 + (i % 2) * 380; doc.image(p.jpg, X, top, { fit: [FW, 340], align: 'center', valign: 'center' }); doc.font('r').fontSize(11).text(`${p.nameEn}${p.nameRu ? ` / ${p.nameRu}` : ''}`, X, top + 346, { width: FW, align: 'center', height: 28, ellipsis: true }); });
    doc.end();
  });
}

export async function offerDocx(o, photos) {
  const R = (text, x = {}) => new TextRun({ text, ...x }), P = (children, x = {}) => new Paragraph({ children: [].concat(children), ...x }), TW = 20, body = [];
  ['en', 'ru'].forEach((l, n) => { const v = view(o, l), t = v.t, B = { bold: true };
    body.push(P(R(v.date, { bold: true, italics: true }), { alignment: AlignmentType.RIGHT, pageBreakBefore: n > 0 }), P([R(t.name, { bold: true, underline: {} }), R(' ' + v.name, { italics: true })], { alignment: AlignmentType.CENTER, spacing: { after: 700 } }), P(R(t.title, { bold: true, underline: {}, size: 26 }), { alignment: AlignmentType.CENTER, spacing: { after: 420 } }), P([R(t.info + ' ', B), R(v.quoted, { italics: true }), R(v.form)], { spacing: { after: 200 } }), P(R(t.list, B), { spacing: { after: 120 } }));
    const cell = (c, i, head) => new TableCell({ width: { size: W[i] * TW, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, margins: { top: 60, bottom: 60, left: 70, right: 70 }, children: [P(R(c, { bold: head, size: 21 }), { alignment: AlignmentType.CENTER })] });
    body.push(new Table({ layout: TableLayoutType.FIXED, width: { size: 505 * TW, type: WidthType.DXA }, columnWidths: W.map((w) => w * TW), rows: [new TableRow({ tableHeader: true, cantSplit: true, children: t.cols.map((c, i) => cell(c, i, true)) }), ...v.rows.map((r) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, i, false)) }))] }), P([], { spacing: { after: 80 } }));
    for (const [a, b] of v.fields) body.push(P([R(a + ' ', B), R(b)]));
    body.push(P([R(t.boss, B), R('\t' + v.boss, B)], { spacing: { before: 680, after: 860 }, tabStops: [{ type: TabStopType.RIGHT, position: 505 * TW }], keepNext: true }), P(R(t.contacts, B)), P(R(`${t.address} ${v.address}`)), P(R(`${t.tel} ${v.phones[0] || ''}`)), ...v.phones.slice(1).map((p) => P(R(p), { indent: { left: 520 } })), P(R(`E-mail: ${v.email}`)), P(R(`Web: ${v.web}`)), P([R(t.person + ' ', B), R(v.person)], { spacing: { before: 240 } }));
    if (o.agency) body.push(P(R(AGENCY[0], { bold: true, size: 22 }), { alignment: AlignmentType.JUSTIFIED, spacing: { before: 320 } })); });
  photos.forEach((p, i) => { const k = Math.min(660 / p.w, 440 / p.h, 1); body.push(P(new ImageRun({ type: 'jpg', data: p.jpg, transformation: { width: Math.round(p.w * k), height: Math.round(p.h * k) } }), { alignment: AlignmentType.CENTER, pageBreakBefore: i % 2 === 0, keepNext: true }), P(R(`${p.nameEn}${p.nameRu ? ` / ${p.nameRu}` : ''}`, { size: 22 }), { alignment: AlignmentType.CENTER, spacing: { after: 240 } })); });
  return Packer.toBuffer(new Document({ creator: o.common.nameEn, title: 'Commercial offer', styles: { default: { document: { run: { font: 'Times New Roman', size: 24 } } } }, sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 800, bottom: 720, left: 900, right: 900 } } }, children: body }] }));
}
