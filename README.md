[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Usepcryto11/spotdiff16-usepcrypto/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Usepcryto11/spotdiff16-usepcrypto/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# 🏮 Lampu Kota, Beda Tipis

Game **cari perbedaan** berlatar kota Indonesia di jam-jam lampu mulai menyala.
Dua gambar berdampingan kelihatan sama persis — padahal ada beda tipis yang
sengaja disembunyikan: jam stasiun yang berubah, balon yang hilang, bercak
jerapah yang lenyap. Klik bedanya di gambar kiri *atau* kanan, lingkaran hijau
menandai yang sudah ketemu di kedua gambar, dan penghitung besar di atas
selalu menunjukkan berapa beda yang masih tersisa.

Entry untuk bounty make.fun
[best-spot-the-difference-game-20261216-0400](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
· repo `spotdiff16-usepcrypto`.

## Cara main

1. Tekan **Mulai main** (atau Enter).
2. Bandingkan Gambar A dan Gambar B, lalu **klik perbedaan** yang kamu temukan
   di gambar mana pun. Klik yang benar: +100 poin dan lingkaran hijau muncul
   di kedua gambar.
3. Klik yang salah: **+5 detik** waktu dan satu kesalahan tercatat.
4. Mentok? Pakai **Petunjuk** (3 per level) — lingkaran kuning berkedip di
   dekat satu beda yang belum ketemu.
5. Selesaikan semua beda untuk naik level. Bonus akhir level dihitung dari
   kecepatan, kesalahan, dan petunjuk yang terpakai; bintang 1–3 menilai
   seberapa bersih permainanmu.

## Level

| # | Level | Isi gambar | Beda |
|---|-------|------------|------|
| 1 | **Stasiun Senja** | Kereta KRL, papan jadwal, jam besar, lampu gantung, merpati | 7 |
| 2 | **Pasar Malam** | Bianglala, komidi putar, booth lempar gelang, balon, popcorn | 7 |
| 3 | **Kebun Binatang Pagi** | Jerapah, gajah, zebra, flamingo, pohon mangga, es krim | 8 |

Tiap level makin kecil dan makin licik bedanya. Setiap scene digambar dua kali
dari kode yang sama persis; gambar B hanya membalik daftar perbedaan yang
terdaftar, jadi target klik selalu cocok dengan yang terlihat.

## Kontrol

| Tombol | Fungsi |
|--------|--------|
| Klik mouse | Tandai perbedaan (di gambar mana pun) |
| Enter / Spasi | Mulai, lanjut, level berikutnya |
| H | Petunjuk |
| P / Esc | Jeda |
| R | Ulang level |
| M | Suara nyala/mati |
| 1 / 2 / 3 | Pilih level langsung |

Efek suara (chime ketemu, buzz salah, jingle menang) dibuat dari osilator
WebAudio — tidak ada file audio.

## Teknologi

- **Statis & offline**: `game/index.html` + modul ES di `game/src/`, tanpa
  build step, tanpa library, tanpa font/CDN, tanpa satu pun request jaringan.
  Semua gambar dilukis dengan Canvas 2D dari kode.
- `game/src/scene-stasiun.js`, `scene-pasar-malam.js`, `scene-kebun.js` —
  satu file per scene; `draw-helpers.js` primitif lukis bersama;
  `main.js` state/input/render loop; `ui.js` HUD & kartu overlay;
  `audio.js` efek suara.
- `main.ts` menyerahkan entry: menyalin `game/` + `screenshots/` ke folder
  output (`/output`, atau `MAKEFUN_OUTPUT_DIR` di lokal) dan menulis
  `dossier.json` via `buildDossier` dari `vendor/makefun-game.ts`.
- `screenshots/` berisi 4 render asli game (1280×800), diambil dari state
  permainan sungguhan lewat parameter `?shot=cover|level2|hint|win`.

## Jalan lokal

```sh
node serve.ts          # lalu buka http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # uji artefak entry
```

Butuh Node 22+ (untuk `main.ts`/`serve.ts`); gamenya sendiri cukup dibuka
lewat server statis apa pun di desktop Chrome.
