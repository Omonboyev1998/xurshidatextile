// Administrator yaratish yoki parolini almashtirish:  npm run admin -- <login>
import { createInterface } from 'node:readline';
import { setPassword, userByLogin, MIN_PASSWORD } from '../src/auth.js';
const login = process.argv[2];
if (!/^[a-z0-9._-]{3,40}$/i.test(login || '')) { console.error('Foydalanish: npm run admin -- <login>   (3-40 ta lotin harfi, raqam, nuqta yoki chiziqcha)'); process.exit(1); }
const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: !!process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();
async function secret(label) { process.stdout.write(label); const w = rl._writeToOutput; if (process.stdin.isTTY) rl._writeToOutput = () => {}; const { value } = await lines.next(); rl._writeToOutput = w; process.stdout.write('\n'); return value || ''; }
for (;;) {
  const a = await secret(`Yangi parol (kamida ${MIN_PASSWORD} belgi): `);
  if (a.length < MIN_PASSWORD) { console.log('Parol qisqa.'); if (!process.stdin.isTTY) process.exit(1); continue; }
  if (a !== await secret('Parolni takrorlang: ')) { console.log('Parollar mos kelmadi.'); if (!process.stdin.isTTY) process.exit(1); continue; }
  const old = userByLogin(login); await setPassword(login, a); console.log(old ? 'Parol almashtirildi.' : 'Administrator yaratildi.'); break;
}
rl.close(); process.exit(0);
