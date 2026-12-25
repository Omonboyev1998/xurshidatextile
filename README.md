# Xurshida textile sayti

Ingliz, rus, turk va o‘zbek tillaridagi katalog va narx so‘rovi sayti. Server va baza kerak emas: `content/` papkasidagi ma’lumotdan tayyor sahifalar yig‘iladi.

## Birinchi marta ishga tushirish

1. GitHub’da **Settings → Pages → Source: GitHub Actions** ni tanlang. Bepul tarifda Pages faqat ochiq (public) repozitoriyda ishlaydi.
2. **Actions → Saytni joylash → Run workflow** ni bosing. Sayt `https://omonboyev1998.github.io/xurshidatextile/` manzilida ochiladi.
3. O‘z domeningiz bo‘lsa, uni **Settings → Pages → Custom domain** ga yozing va workflow’ni qayta ishga tushiring.

## Boshqaruv paneli

Manzil: `/admin/`. Kirish uchun GitHub’da **Settings → Developer settings → Fine-grained tokens** bo‘limida token yarating: faqat shu repozitoriy, **Contents: Read and write**. Panelda **Sign In Using Access Token** ni tanlab, tokenni kiriting. Tokenni hech kimga bermang va repozitoriyga yozmang.

Panelda saqlangan har bir o‘zgarish repozitoriyga yoziladi va sayt bir necha daqiqada yangilanadi.

- **Mahsulotlar:** nom, rasm, tarkib, zichlik, o‘lcham, rang, narx. Namunani o‘zingiznikiga almashtirgach, “Bu namuna” belgisini o‘chiring. Namuna sahifalari qidiruv tizimlariga berilmaydi.
- **Korxona:** aloqa, quvvat, eng kam buyurtma, muddat, eksport davlatlari. Bo‘sh maydon saytda ko‘rinmaydi.
- **Sertifikat:** OEKO-TEX bo‘limi raqam va institut kiritilgandagina chiqadi, muddati o‘tgach keyingi yig‘ishda yo‘qoladi.

## Kod

| Joy | Vazifasi |
| --- | --- |
| `content/` | Mahsulotlar va korxona ma’lumotlari |
| `src/i18n.js` | To‘rt tildagi doimiy matnlar |
| `src/art.js` | Rasm bo‘lmaganda chiqadigan texnik chizmalar |
| `src/site.css`, `src/site.js` | Ko‘rinish va brauzer kodi |
| `build.js` | Sahifalarni yig‘uvchi skript |

Kompyuterda ko‘rish: `npm run dev` (Node 20 yoki yangiroq).

Shriftlar: Onest va Unbounded, SIL Open Font License 1.1.
