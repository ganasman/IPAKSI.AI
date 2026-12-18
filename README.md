# IPAKSI.AI (FE)

Next.js (App Router) + TypeScript + Tailwind v4. Mobile-first, UI Bahasa Melayu, semua data mock (localStorage).

## Jalankan
```bash
npm install
npm run dev      # http://localhost:3000  (buka dalam mod mobile DevTools)
npm run build && npm start
```
Log masuk mock menerima sebarang input. Butang "Demo: mulakan sesi sekarang" (hanya dev) pada butiran sesi
membolehkan anda mencuba panggilan. "Set semula data demo" di Tetapan memadam semua data tempatan.

## Peta laluan
| Laluan | Kandungan |
|---|---|
| `/`, `/welcome`, `/login/patient`, `/login/doctor` | Splash, sambutan, log masuk |
| `/questionnaire`, `/questionnaire/done` | Soal selidik 5 langkah |
| `/today` | Beranda (meter perasaan, waktu solat, zikir, Ruang Tenang, sesi) |
| `/IPAKSI.AI` | Chat AI + sidebar riwayat + meter + soalan "berjumpa ahli terapi?" |
| `/emergency` | Bantuan segera (kiraan mundur 999, kenalan pelan keselamatan) |
| `/sessions`, `/sessions/book/[doctor]`, `/sessions/[id]` (+`/reschedule`, `/share`, `/recap`), `/sessions/history`, `/sessions/timetable` | Modul sesi |
| `/call/[id]` | Panggilan suara/video (`instant` = panggilan segera) |
| `/chat/[doctor]` | Chat dengan doktor |
| `/check-in`, `/profile`, `/profile/insights` | Check-in, profil, insight |
| `/profile/account`, `/profile/settings`, `/profile/privacy`, `/help` | Akaun, tetapan, kawalan data, bantuan |
| `/calm/dua`, `/calm/breathing`, `/calm/journal`, `/calm/safety-plan` | Doa & zikir, pernafasan, muhasabah, pelan keselamatan |
| `/login/doctor` (+ `/forgot`, `/pin`, `/setup`, `/setup/pin`) | Log masuk doktor, tetapan semula kata laluan, log masuk pantas (PIN, Face ID/cap jari simulasi) |
| `/profile/care` | Tugasan penjagaan daripada doktor (sisi pasien) |
| `/doctor`, `/doctor/notifications`, `/doctor/profile` (+ `/edit`, `/preferences`, `/security`) | UI doktor: Hari Ini, Notifikasi, Profil |
| `/doctor/patients` (+ `/[id]`, `/consent`, `/summary`, `/checkin`, `/care`, `/care/[intervensi]`) | Modul Pesakit: senarai, ikhtisar, persetujuan, ringkasan chatbot, semakan check-in (termasuk krisis), rancangan penjagaan |
| `/doctor/reviews` (+ `/[id]/edit`), `/doctor/patients/[id]/care/new` | Intervensi AI (lulus/tolak/ubah), audit balasan AI, intervensi baharu |
| `/doctor/schedule` | Jadual mingguan, slot terbuka, permintaan sesi |
| `/doctor/call/[id]` (+ `/incoming`), `/doctor/session/[id]/review` | Panggilan masuk (simulasi), sesi suara/video berjalan, semak & selesai dengan sorotan AI |
| `/doctor/patients/[id]/messages`, `/doctor/profile/audit` | Mesej ke pesakit, log audit persetujuan |

## Struktur
- `src/lib/i18n/ms.ts` semua teks UI (BM)
- `src/app/globals.css` design token (warna, font)
- `src/lib/*` store localStorage (`store.ts`), sesi/auth, chat, check-in, persetujuan, dll.
- `src/lib/mock/*` data mock (doktor, sesi, slot, zikir, doa, waktu solat, pengesanan bahaya)

## Senarai semak sebelum rilis (WAJIB)
1. **Pengesanan bahaya** (`lib/mock/safety.ts`) hanya padanan kata kunci. Ganti dengan model di BE, disemak pakar klinikal.
2. **Nombor bantuan**: sahkan 999 dan Talian Kasih 15999 dengan sumber rasmi.
3. **Waktu solat** (`lib/mock/prayer.ts`) ialah waktu contoh. Sambung ke JAKIM/e-Solat.
4. **Kandungan agama** (zikir, doa) mesti disemak ustaz/pakar agama.
5. **Privasi**: data kesihatan ialah data sensitif di bawah PDPA 2010. Semak dengan pihak undang-undang
   (persetujuan, penyimpanan, rakaman suara/video, pemindahan data merentas sempadan).
6. **Auto-dail 999**: pelayar tidak boleh mendail sepenuhnya sendiri (iOS minta pengesahan). Reka bentuk semasa
   mencuba selepas kiraan mundur dan sentiasa menyediakan butang besar.
7. Foto doktor dan logo/maskot sebenar (kini avatar inisial dan SVG buatan).
8. Panggilan suara/video sebenar (WebRTC/Agora/Twilio), notifikasi push, auth sebenar: tahap BE.

## Nota doktor
- Data doktor ada dalam `lib/portal.ts` (kunci `IPAKSI.AI:portal-v2`). `usePortal()` menggabungkan tempahan pesakit aplikasi (`IPAKSI.AI:sessions`) untuk doktor yang sama sebagai pesakit `me`. Terima/tolak/selesai menulis semula ke store pesakit.
- Selepas seorang doktor log masuk pada peranti ini, pemasa auto-terima mock di sisi pasien dimatikan (kunci `IPAKSI.AI:doctor-device`). Doktor yang memutuskan.
- Permintaan akses data daripada doktor ke pesakit `me` muncul di skrin perkongsian pasien (`lib/consent.ts`, medan `requested`). Tugasan yang ditetapkan doktor muncul di `/profile/care`. Ringkasan yang dihantar doktor menggantikan teks rekap contoh pada rekap pasien.
- PIN disimpan sebagai cincang bergaram dalam localStorage (mock). BE mesti mengesahkan PIN dan menghadkan percubaan di pelayan.
- Face ID / cap jari ialah simulasi. Sokongan sebenar guna WebAuthn.
- Intervensi dan semakan check-in ada dalam `lib/care.ts` (`IPAKSI.AI:care-v1`). Kandungan agama (doa) wajib disemak ustaz; sumber/bilangan bacaan dalam desain perlu disahkan.
- Butang "Demo" (hanya mod dev): mulakan sesi sekarang pada ikhtisar pesakit, dan simulasi panggilan masuk pada Hari Ini.
- Sorotan panggilan ialah draf AI tiruan, hanya muncul jika pesakit bersetuju dengan rakaman. Hanya sorotan yang diluluskan doktor dimaksudkan masuk ke rekod pesakit.
