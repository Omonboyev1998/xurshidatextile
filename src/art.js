// Texnik eskizlar (flat sketches). Rasm yuklanmagan mahsulotlar shu chizmalar bilan ko'rinadi.
const S = 'stroke="#141a45" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"';
const body = (d) => `<path d="${d}" style="fill:var(--c,#fff)" ${S}/>`;
const line = (d) => `<path d="${d}" fill="none" ${S}/>`;
const thin = (d) => `<path d="${d}" fill="none" stroke="#141a45" stroke-width="1" stroke-linecap="round"/>`;
const dash = (d) => `<path d="${d}" fill="none" stroke="#141a45" stroke-width="1.1" stroke-dasharray="4 2.6"/>`;
const inner = (d) => `<path d="${d}" style="fill:color-mix(in srgb,var(--c,#fff),#141a45 16%)" ${S}/>`;
const ribs = (x1, x2, y1, y2, step = 5) => { let d = ''; for (let x = x1 + step; x < x2; x += step) d += `M${x} ${y1}V${y2}`; return thin(d); };

const seam = line('M76 46C67 62 66 84 68 102M164 46C173 62 174 84 172 102');
const neckFront = inner('M91 41C100 33 140 33 149 41C141 36 99 36 91 41Z') + body('M91 41C98 62 142 62 149 41L142 38.500C135 53 105 53 98 38.500Z');
const neckBack = body('M91 41C103 48 137 48 149 41L142 37C132 42 108 42 98 37Z');
const teeD = (b) => `M91 41C78 45 66 50 56 56L24 104L54 122L68 102C70 134 68 172 67 206C100 210 140 210 173 206C172 172 170 134 172 102L186 122L216 104L184 56C174 50 162 45 149 41${b ? 'C137 48 103 48 91 41Z' : 'C142 62 98 62 91 41Z'}`;
const longD = (b) => `M91 41C78 45 68 48 60 54C44 74 36 130 24 186L46 192C54 162 62 132 68 108C69 140 68 174 67 206H173C172 174 171 140 172 108C178 132 186 162 194 192L216 186C204 130 196 74 180 54C172 48 162 45 149 41${b ? 'C137 48 103 48 91 41Z' : 'C142 62 98 62 91 41Z'}`;
const teeHem = dash('M67 199C100 203 140 203 173 199M30 96L59 114M210 96L181 114');
const longTrim = line('M67 192H173M28 172L50 178M212 172L190 178') + ribs(67, 173, 192, 206, 6) + thin('M33 174L29 187M39 175L35 189M45 177L41 190M207 174L211 187M201 175L205 189M195 177L199 190');

const tee = (b) => body(teeD(b)) + (b ? neckBack : neckFront) + seam + teeHem;
const polo = (b) => b
  ? body(teeD(1)) + body('M90 42C96 30 144 30 150 42C140 52 100 52 90 42Z') + seam + teeHem
  : body(teeD(0)) + inner('M91 41C100 31 140 31 149 41C142 60 98 60 91 41Z') + body('M112 56H128V102H112Z') + dash('M115 58V99H125V58')
    + body('M91 41L98 32C100 44 110 52 120 56L104 74C96 64 92 54 91 41Z') + body('M149 41L142 32C140 44 130 52 120 56L136 74C144 64 148 54 149 41Z')
    + '<g fill="#fff" stroke="#141a45" stroke-width="1.2"><circle cx="120" cy="66" r="2.300"/><circle cx="120" cy="79" r="2.300"/><circle cx="120" cy="92" r="2.300"/></g>' + seam + teeHem;
const sweat = (b) => body(longD(b)) + (b ? neckBack : neckFront + line('M111 56L120 70L129 56')) + seam + longTrim;
const hoodie = (b) => body(longD(b)) + seam + longTrim + (b
  ? body('M88 44C78 4 162 4 152 44C146 62 130 70 120 76C110 70 94 62 88 44Z') + line('M120 14V76')
  : body('M88 44C78 4 162 4 152 44C146 60 130 66 120 74C110 66 94 60 88 44Z') + inner('M100 42C96 18 144 18 140 42C136 54 128 58 120 64C112 58 104 54 100 42Z')
    + line('M109 60C107 76 109 90 107 104M131 60C133 74 131 86 133 98') + body('M90 146H150L166 174V192H74V174Z') + dash('M94 150L79 175M146 150L161 175'));
const jogger = (b) => body('M78 34H162C168 90 174 150 176 204H136C132 160 126 120 120 94C114 120 108 160 104 204H64C66 150 72 90 78 34Z')
  + line('M77 48H163M120 48V94M65 190H105M135 190H175') + ribs(78, 162, 34, 48, 6) + ribs(65, 105, 190, 204, 6) + ribs(135, 175, 190, 204, 6)
  + (b ? body('M132 66H156V92L144 98L132 92Z') + dash('M134 70H154') : line('M90 48C88 64 82 76 74 84M150 48C152 64 158 76 166 84M115 46C113 60 116 68 113 78M125 46C127 58 124 66 127 74'));
const bodysuit = (b) => body(`M93 45C80 48 70 52 61 58L38 94L62 108L74 92V146C76 172 100 178 104 206H136C140 178 164 172 166 146V92L178 108L202 94L179 58C170 52 160 48 147 45${b ? 'C137 51 103 51 93 45Z' : 'C140 64 100 64 93 45Z'}`)
  + (b ? body('M93 45C103 51 137 51 147 45L141 41C132 46 108 46 99 41Z') : inner('M93 45C102 38 138 38 147 45C138 41 102 41 93 45Z') + body('M93 45C100 64 140 64 147 45L141 42.500C134 56 106 56 99 42.500Z') + line('M93 45C84 56 78 64 76 74M147 45C156 56 162 64 164 74'))
  + dash('M80 148C84 170 106 176 110 204M160 148C156 170 134 176 130 204M43 87L67 101M197 87L173 101')
  + (b ? '' : '<g fill="#fff" stroke="#141a45" stroke-width="1.200"><circle cx="110" cy="200" r="2.400"/><circle cx="120" cy="200" r="2.400"/><circle cx="130" cy="200" r="2.400"/></g>');
const set = (b) => `<g transform="translate(104 92) scale(.6)">${jogger(b)}</g><g transform="translate(-6 0) scale(.72)">${hoodie(b)}</g>`;
const roll = () => body('M44 92C40 130 50 166 42 208C76 200 108 214 146 206C152 170 142 130 146 92Z') + thin('M66 108C64 140 72 170 66 200M94 108C96 142 88 172 96 204M122 108C120 140 128 172 122 204')
  + body('M44 40H180A15 29 0 0 1 180 98H44A15 29 0 0 1 44 40Z') + inner('M180 40A15 29 0 1 1 180 98A15 29 0 1 1 180 40Z')
  + thin('M180 47A11 22 0 1 1 180 91A11 22 0 1 1 180 47M180 53A8 16 0 1 1 180 85A8 16 0 1 1 180 53') + '<ellipse cx="180" cy="69" rx="4.500" ry="9" fill="#fff" stroke="#141a45" stroke-width="1.600"/>' + thin('M44 84H172');
const cone = () => { let d = ''; for (let i = 0; i < 17; i++) { const y = 56 + i * 8, w = 23 + (y - 46) * 0.245; d += `M${(120 - w).toFixed(1)} ${y + 5}Q120 ${y - 5} ${(120 + w).toFixed(1)} ${y}`; } return '<path d="M104 28H136L140 46H100Z" fill="#fff" ' + S + '/><path d="M62 196H178L182 210H58Z" fill="#fff" ' + S + '/>' + body('M97 46H143L178 196H62Z') + thin(d) + line('M174 176C206 170 196 212 222 204'); };

const ART = { tee, polo, sweat, hoodie, jogger, body: bodysuit, set, roll, cone };
const HAS_BACK = new Set(['tee', 'polo', 'sweat', 'hoodie', 'jogger', 'body', 'set']);
export const art = (type, back = false) => `<svg viewBox="0 0 240 240" aria-hidden="true">${(ART[type] || tee)(back ? 1 : 0)}</svg>`;
export const KINDS = Object.keys(ART);
export const hasBack = (type) => HAS_BACK.has(type);
