# Xurshida textile sayti

To‘rt tilli (ingliz, rus, turk, o‘zbek) mahsulot katalogi, narx so‘rovi va boshqaruv paneli. Ko‘rinishi [FlyonUI](https://flyonui.com/) (MIT) va Tailwind CSS, serveri Node.js, bazasi SQLite.

## VPS’ga o‘rnatish (Ubuntu yoki Debian)

1. Domeningiz DNS sozlamasida subdomen uchun **A** yozuv qo‘shing: masalan, `textile` → VPS IP manzili.
2. VPS’ga SSH orqali kirib, yozing (subdomenni o‘zingiznikiga almashtiring):

```bash
curl -fsSLO https://raw.githubusercontent.com/Omonboyev1998/xurshidatextile/main/deploy/install.sh
sudo bash install.sh textile.sizning-domeningiz.uz
```

Skript mavjud nginx yoki Apache’ga yangi sayt faylini qo‘shadi, HTTPS oladi va admin login-parolini so‘raydi. Boshqa saytlar sozlamasiga va tizimdagi Node.js’ga tegmaydi.

## Kundalik buyruqlar

| Buyruq | Vazifasi |
| --- | --- |
| `sudo xurshida admin <login>` | Administrator qo‘shish yoki unutilgan parolni almashtirish |
| `sudo xurshida update` | Zaxira nusxa olib, GitHub’dagi yangi kodni o‘rnatish |
| `sudo xurshida backup` | Hozir zaxira nusxa olish (har kuni 03:20 da o‘zi ham olinadi) |
| `sudo xurshida logs` | Xatolar jurnali |

Ma’lumotlar `/var/lib/xurshidatextile` da: baza, rasmlar va oxirgi 14 ta zaxira. Zaxirani vaqti-vaqti bilan boshqa joyga ham ko‘chiring, server buzilsa, ichidagi nusxa ham yo‘qoladi.

**Telegram xabari:** @BotFather’da bot yarating, tokeni va chat ID’ni `/etc/xurshidatextile.env` ga yozib, `sudo xurshida restart` qiling.

## Panel (`/admin`)

So‘rovlar, tijorat taklifi, mahsulotlar, bo‘limlar, to‘rt tildagi barcha matnlar, aloqa, korxona raqamlari, sertifikat, bosh sahifa rasmi va parol. «Namuna» belgili mahsulotlar saytda ogohlantirish bilan chiqadi va qidiruv tizimlariga berilmaydi.

**Tijorat taklifi:** mahsulotlar belgilanadi, eksport shakli inglizcha va ruscha o‘zi to‘ladi, PDF yoki Word qilib olinadi. Nav, umumiy hajm va HS kodi mahsulot kartochkasidan olinadi. Imzo va muhr uchun joy ochiq qoladi.

## Kompyuterda ishga tushirish

Node.js 22.13 yoki yangiroq kerak.

```bash
npm install
npm run admin -- admin     # login yaratish
npm run dev                # http://localhost:3000
npm run css                # ko‘rinish o‘zgarganda public/app.css ni qayta yig‘ish
```

| Joy | Vazifasi |
| --- | --- |
| `src/site.js`, `src/admin.js` | Sayt va panel sahifalari |
| `src/auth.js`, `src/db.js` | Kirish, sessiya, baza |
| `src/i18n.js` | Asl matnlar (paneldagi o‘zgarish ustun turadi) |
| `content/` | Boshlang‘ich ma’lumot; `content/import/` dagi mahsulotlar bazaga bir marta qo‘shiladi, mavjudlari o‘zgarmaydi |

Shriftlar: Onest, Unbounded va (hujjatlarda) Liberation Serif, SIL Open Font License 1.1. Ikonkalar: Tabler Icons, MIT.
