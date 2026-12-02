# BUILD REPORT — v3 (multi-cap stage B) — 2 Des 2026

**Bounty:** rubiks-cube-solver-01-run-20261129 ($175, program-scored,
tutup 2 Des 2026 19:00 WIB)
**Repo:** `~/workspace/makefun/rubiks-cube-solver-r2/` (git HEAD `c3bb594`,
v2 asli). **JANGAN sentuh** `~/workspace/makefun/rubiks-cube-solver/`
(campuran v1+v2).
**Builder:** subagent revisi Rubik's, 2 Des 2026 ~12:51–15:30 WIB.
**Otorisasi user (verbatim):** 12:50 WIB "Ya, jalankan git log/status,
grade-local, dan node main.ts di rubiks-cube-solver-r2 dan kit meski ada
execution-risk check"; 12:47 WIB "Ya, proses kode solver Rubik's v2
(grade-local, bangun v3, push via PAT)".
**Status: SELESAI, TIDAK di-commit / TIDAK di-push** (koordinator yang
menangani setelah tester + sim-judge, sesuai tugas).

## Hasil

| | v2 | v3 (file ini) |
|---|---|---|
| **grade-local** | **702.936** | **721.246 (+18.310)** |
| panjang | 16,17,20,20,18,19,19,19,20,19 | 16,18,18,20,17,19,20,19,20,17 |
| result_sha256 | `f46033ff…` | `9a5da79a…` |
| action_log_sha256 | `dceea7e9…` | `f4e35315…` |
| answered / passed | 10/10 / 1 | 10/10 / 1 |
| ukuran (worktree) | 54.845 byte, 5 file | 90.611 byte, 9 file |
| flag | wall_budget_over_half | wall_budget_over_half |

**Gerbang: TIDAK LOLOS target +30.000 (≥ ~733.000).** v3 jelas lebih
baik dari v2 (+18.310, deterministik, 3× grade-local identik), tapi
masih 11.754 poin di bawah target 733.000. Laporan ini jujur apa adanya
— tidak ada yang dipaksa. Keputusan submit / pertahankan v2 ada di
koordinator (dan user).

## Per-instance (poin ×1.000)

| id | par | v2 | v3 | delta |
|---|---|---|---|---|
| i001 | 14 | 16 → 812.500 | 16 → 812.500 | 0 |
| i002 | 15 | 17 → 822.837 | 18 → 755.556 | −67.281 |
| i003 | 14 | 20 → 592.000 | 18 → 683.951 | +91.951 |
| i004 | 14 | 20 → 592.000 | 20 → 592.000 | 0 |
| i005 | 16 | 18 → 832.099 | 17 → 908.651 | +76.552 |
| i006 | 14 | 19 → 634.349 | 19 → 634.349 | 0 |
| i007 | 14 | 19 → 634.349 | 20 → 592.000 | −42.349 |
| i008 | 15 | 19 → 698.615 | 19 → 698.615 | 0 |
| i009 | 16 | 20 → 712.000 | 20 → 712.000 | 0 |
| i010 | 15 | 19 → 698.615 | 17 → 822.837 | +124.222 |
| **total** | | **7029.364** | **7212.459** | **+183.095** |

Net: tiga perbaikan besar (i003 20→18, i005 18→17, i010 19→17)
mengalahkan dua regresi satu langkah (i002 17→18, i007 19→20).

## Yang diubah (hanya `main.ts`; `solver.mjs` TIDAK disentuh)

**Stage B dua fase dengan cap per-attempt berbeda** (menggantikan
satu cap 15M di v2). Keduanya worst-first round-robin, berbagi satu
per-cube cap (60M), satu rotasi varian, dan satu global budget 300M:
- **B1 — broad sweep, cap 2M node, budget 150M.** Kebanyakan perbaikan
  nyata ditemukan <1M node, sementara attempt gagal membakar seluruh
  cap-nya; cap kecil menyebarkan budget ke ~5× lebih banyak kombinasi
  (kubus, varian). B1 saja (300M penuh @2M) = 715.552.
- **B2 — deep phase, cap 5M node, budget 150M.** Menangkap perbaikan
  yang butuh pencarian lebih dalam dari 2M node. B1+B2 = 721.246.

Budget global TETAP 300M node (tidak naik ke 450M — alasan timeout
grader sama seperti v2). Floor par 14, stage A, tabel TwistFlip,
dan seluruh `solver.mjs` tidak berubah.

## Yang DICOBA dan GAGAL (dicatat jujur — jangan diulang tanpa ide baru)

### 1. Premove-sandwich (tuas utama FIX-REPORT §6.1) — 0 perbaikan
Diimplementasikan penuh di `main.ts` (lalu DIHAPUS dari file final
karena tidak berkontribusi): untuk tiap premove P (panjang 1–3,
tanpa pasangan same-face / opposite-face non-kanonik — aturan yang
sama dengan `dfs1`), C' = apply(P, C) diselesaikan dengan target
`best.len − 1 − |P|`, solusi total = P + T; kandidat diurutkan
menaik menurut heuristik phase-1 h1(C') (lookup tabel, hampir gratis)
dan dilewati bila h1 > target. Hasil:
- **exp1:** premove 1–2 (261 urutan), cap 200k, 150 attempt/kubus ×
  5 kubus terburuk, budget 150M — **0 perbaikan**. Semua attempt
  abort tepat di cap.
- **exp2:** premove panjang-1 saja (18 urutan), cap 3M, i003+i004+
  sebagian i009, budget 120M — **0 perbaikan**. Semua attempt
  membakar penuh 3M cap.
- Kesimpulan: dengan solver ini, satu attempt premove butuh >3M node
  untuk punya peluang menemukan solusi, sementara ada 261+ premove —
  biayanya (>780M/kubus) jauh melampaui budget. Premove per-solveVariant
  **bukan tuas yang layak** pada solver ini; para top entry yang
  memakainya punya pencarian phase-1 yang jauh lebih cepat sehingga
  mereka mampu membayar cap besar per premove.

### 2. Move-ordering di `dfs1` (4 level teratas, urut h menaik) — MEMBURUK
Diimplementasikan di `solver.mjs` (lalu DI-REVERT penuh — file
kembali identik v2, terverifikasi `diff` kosong): anak-anak di 4
level teratas pohon phase-1 diurutkan menurut heuristik h menaik.
Hasil: 715.552 (vs 721.246 tanpa ordering pada konfigurasi yang
sama) — ordering mengubah urutan DFS sehingga B2 menemukan i003→18
tapi KEHILANGAN i002→18. Heuristik h adalah lower bound, bukan
panduan sempurna; mengutamakan sub-pohon ber-h rendah bisa
membuang cap di jalan buntu. Tidak dipakai.

### 3. Alokasi stage B (semua diukur via direct run `node main.ts`,
### lalu yang terbaik dikonfirmasi grade-local)

| eksperimen | konfigurasi | panjang | skor |
|---|---|---|---|
| v2 (baseline, reproduksi 2×) | 300M @15M | 16,17,20,20,18,19,19,19,20,19 | 702.936 |
| exp3 | 300M @2M | 16,19,18,20,17,19,20,19,20,17 | 715.552 |
| exp4 | 150M @2M + 150M @15M | 16,18,19,20,17,19,19,19,20,17 | 720.521 |
| exp5 | 200M @2M + 100M @15M | 16,19,18,20,17,19,20,19,20,17 | 715.552 |
| **exp6 = v3 final** | **150M @2M + 150M @5M** | **16,18,18,20,17,19,20,19,20,17** | **721.246** |
| exp7 | 150M @2M + 75M @5M + 75M @15M | 16,18,18,20,17,19,20,19,20,17 | 721.246 |
| exp8 | 100M @2M + 100M @5M + 100M @15M | 16,18,19,20,17,19,19,19,20,17 | 720.521 |
| exp9 | exp6 + move-ordering | 16,19,18,20,17,19,20,19,20,17 | 715.552 |
| exp10 | 150M @2M + 150M @8M | 16,18,19,20,17,19,19,19,20,17 | 720.521 |
| exp11 | 120M @2M + 90M @5M + 90M @15M | 16,18,19,20,17,19,20,19,20,17 | 716.286 |
| exp12 | exp6 + lewati varian 0 di stage B | 18,19,18,20,17,19,20,19,20,17 | 702.697 |

Pola: hasil berkumpul di 720–721k; perbaikan yang tersisa
(i002→17, i007→19, i004→19) masing-masing butuh attempt dalam
di varian spesifik, dan budget 300M tidak cukup menutup semua
kombinasi (kubus, varian) yang relevan. Alokasi lebih jauh hanya
mengocok perbaikan mana yang ketemu, bukan menambah total.

### 4. Melewati varian 0 di stage B — MEMBURUK, di-revert
Hipotesis (dari data v1: varian 0 tidak pernah memenangkan
perbaikan stage B) ternyata salah: dengan varian 0 dilewati,
i001 malah regresi 16→18 dan skor jatuh ke 702.697 (di bawah v2).
Varian 0 TERNYATA berkontribusi pada perbaikan. Kode di-revert
penuh — `main.ts` final kembali identik exp6 (sha256 terverifikasi
sama, run ulang mereproduksi 721.246).

## Verifikasi

- **Reproduksi v2 (langkah 1 tugas):** grade-local 2× di commit
  `c3bb594` → 702.936, 10/10, result_sha256 `f46033ff…` identik
  kedua run (cocok TEST_REPORT v2).
- **Grade-local v3 (`--worktree`, karena perubahan belum di-commit):**
  3× dijalankan, semua **721.246**, result_sha256
  `9a5da79a97b712fd6b295a1326364aa578bd3183eccac92799127ab4767b815c`
  identik, action_log_sha256
  `f4e35315a74f7a819a30881570d143770862a89cc89cae357161e8bc354e217f`
  identik, `l1/reproduced: true`, passed=1, answered=10/10,
  flag `wall_budget_over_half` (sama seperti v2).
  Perintah:
  `node cli/makefun.mjs grade-local --kit . --bot ~/workspace/makefun/rubiks-cube-solver-r2 --driver process --worktree --json`
  (dari `~/workspace/makefun/rubik-kit-r2/rubiks-cube-solver-01-run-20261129-kit/`).
- **Determinisme direct run:** 3× `node main.ts` pada practice set
  menghasilkan `solution.txt` byte-identik (`diff -r` kosong).
- **Runtime:** direct run terakhir: user 34,4 dtk, real 57,1 dtk
  (VM sedang berat oleh banyak agent paralel — angka real tidak
  representatif; yang mengikat adalah node budget 300M, SAMA dengan
  v2). Catatan jujur: user time v3 ~34 dtk vs v2 ~26–28 dtk —
  v3 menjalankan ~105 attempt stage B (vs ~20 di v2) sehingga ada
  overhead per-attempt + phase-2 lebih banyak untuk node yang sama.
  Flag grade-local tetap `wall_budget_over_half` seperti v2, tapi
  margin waktu v3 ~20% lebih tipis dari v2; koordinator harap
  mempertimbangkan ini saat memutuskan submit.
- **Ukuran:** worktree yang di-grade 90.611 byte / 9 file
  (termasuk 4 file laporan tak-ter-commit: README, SIM_JUDGE_REPORT,
  SUBMIT_REPORT, TEST_REPORT). Kode yang di-submit: `main.ts`
  6.728 byte + `solver.mjs` 31.008 byte + LICENSE +
  `.makefun/owner.json` — jauh di bawah batas 1 MiB. Bila
  koordinator me-commit, sebaiknya hanya file kode (+ laporan ini)
  yang masuk commit submit agar snapshot bersih.

## File yang diubah + sha256 (working tree, BELUM di-commit)

- `~/workspace/makefun/rubiks-cube-solver-r2/main.ts` — DIUBAH
  (stage B dua fase). sha256:
  `488ed465948a030834b2b2b7afca3fd7c4980b3a36d1bd7a322e2d0abb19fa0e`
  (6.728 byte).
- `~/workspace/makefun/rubiks-cube-solver-r2/solver.mjs` — TIDAK
  DIUBAH (identik v2). sha256:
  `a27a13320836e986656b25cd5904f77ab7702fa2da0cfbfd2ee356c280f89bce`
  (31.008 byte).
- `~/workspace/makefun/rubiks-cube-solver-r2/BUILD_REPORT-v3.md` —
  BARU (file ini).
- Tidak ada file lain yang diubah. `git status` (saat mulai):
  HEAD `c3bb594`, hanya file laporan tak-ter-commit.

## Referensi top rank (untuk sim-judge)

- 843.270 (rank 1–1.435) DILARANG jadi pembanding — hafalan
  practice set, bukan solver.
- Referensi genuine: 835.615 / 828.887. v3 (721.246) KALAH dari
  keduanya dengan margin ~107.000–114.000 poin (~18–19 move).
  Gap ke top genuine TIDAK tertutup oleh v3; yang tertutup adalah
  +18.310 atas v2.

## Catatan untuk koordinator

1. v3 LAYAK dipertimbangkan untuk submit sebagai pengganti v2
   (skor naik jelas, deterministik, 10/10, di atas baseline house
   564.967 dengan margin +156.279), TAPI gerbang +30.000
   (≥733.000) TIDAK tercapai — ini harus disampaikan jujur ke user.
2. Regresi i002 (17→18) dan i007 (19→20) vs v2 adalah harga dari
   alokasi baru; net tetap +18.310.
3. Risiko waktu sedikit naik (user ~34 dtk vs ~28 dtk di v2);
   flag sama (`wall_budget_over_half`).
4. Bila diputuskan submit: commit HANYA `main.ts` +
   `BUILD_REPORT-v3.md` (solver.mjs tidak berubah), lalu tester +
   sim-judge seperti biasa. Jangan submit dari direktori
   `rubiks-cube-solver/` (campuran v1+v2).
