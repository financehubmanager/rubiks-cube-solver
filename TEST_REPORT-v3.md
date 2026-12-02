# TEST REPORT — Rubik's Cube Solver v3 (INDEPENDEN) — 2 Des 2026

**Tester:** subagent tester independen (sesi `2c7f938b-328a-46b0-9e9c-138cd9ba066e`).
**Tugas:** verifikasi revisi v3 di `~/workspace/makefun/rubiks-cube-solver-r2/`
(working tree BELUM di-commit; HEAD `c3bb594` = v2). **Tidak ada kode diubah,
tidak ada commit/push/submit oleh tester.**
**Otorisasi user (verbatim):** 12:50 WIB "Ya, jalankan git log/status,
grade-local, dan node main.ts di rubiks-cube-solver-r2 dan kit meski ada
execution-risk check"; 12:47 WIB "Ya, proses kode solver Rubik's v2
(grade-local, bangun v3, push via PAT)".
**Bounty:** rubiks-cube-solver-01-run-20261129 ($175, program-scored,
tutup 2 Des 2026 19:00 WIB). Kit:
`~/workspace/makefun/rubik-kit-r2/rubiks-cube-solver-01-run-20261129-kit/`.

## VERDICT: LAYAK SUBMIT

v3 terverifikasi independen: **grade-local 721.246 (2× identik)**,
+18.310 atas v2 (702.936), 10/10 terjawab, deterministik byte-identik,
semua solusi valid menurut checker kit. Risiko timeout grader **tidak
naik terukur** dibanding v2 (lihat §3 — klaim builder "v3 ~20% lebih
berat" TIDAK tereproduksi dalam pengukuran saya). Gerbang target +30.000
(≥733.000) memang **tidak tercapai** (kurang 11.754), tapi itu target
internal koordinator, bukan syarat bounty; v3 tetap perbaikan nyata atas
v2 dengan mekanisme alokasi yang principled (bukan hafalan practice set),
jadi ekspektasi skor di scored set ikut naik. Submit v3 menggantikan v2
(Force_Last) dapat direkomendasikan.

## 1. Grade-local RESMI — 2× independen (kit, `--worktree`)

Perintah (dari direktori kit):
`node cli/makefun.mjs grade-local --kit . --bot ~/workspace/makefun/rubiks-cube-solver-r2 --driver process --worktree --json`

| | run 1 | run 2 | klaim builder |
|---|---|---|---|
| **skor** | **721.246** | **721.246** | 721.246 ✅ |
| passed / answered | 1 / 10 | 1 / 10 | 1 / 10 ✅ |
| wall total grade-local | 102 dtk | 61 dtk | — |
| action_log_sha256 | `f4e35315a74f7a819a30881570d143770862a89cc89cae357161e8bc354e217f` | identik | `f4e35315…` ✅ |
| result_sha256 | `a8e1044f…` | `828abdb5…` | `9a5da79a…` ⚠️ (lihat catatan) |
| flags | `wall_budget_over_half` | (kosong) | `wall_budget_over_half` |
| size (snapshot) | 101.147 byte / 10 file | 101.147 / 10 | 90.611 / 9 ⚠️ (lihat catatan) |
| seed | 14866058535487391443 | identik | — |
| l1.reproduced | true | true | true ✅ |
| snapshot_sha256 | `f39a996d…` | identik | — |

### Per-instance (poin ×1.000) — identik di kedua run, identik klaim builder

| id | par | panjang | poin | v2 | delta |
|---|---|---|---|---|---|
| i001 | 14 | 16 | 812.500 | 812.500 | 0 |
| i002 | 15 | 18 | 755.556 | 822.837 | −67.281 |
| i003 | 14 | 18 | 683.951 | 592.000 | +91.951 |
| i004 | 14 | 20 | 592.000 | 592.000 | 0 |
| i005 | 16 | 17 | 908.651 | 832.099 | +76.552 |
| i006 | 14 | 19 | 634.349 | 634.349 | 0 |
| i007 | 14 | 20 | 592.000 | 634.349 | −42.349 |
| i008 | 15 | 19 | 698.615 | 698.615 | 0 |
| i009 | 16 | 20 | 712.000 | 712.000 | 0 |
| i010 | 15 | 17 | 822.837 | 698.615 | +124.222 |
| **total** | | **184** | **7.212.459** | 7.029.364 | **+183.095** |

Skor = 1.000 × mean = **721.246** (pembulatan half-up dari 721.245,805).
Panjang total 184 vs 187 v2 (−3 move).

### Catatan — dua angka klaim yang TIDAK tereproduksi persis (keduanya BUKAN cacat v3)

1. **`result_sha256` berbeda di tiap invokasi grade-local** — run 1 saya
   `a8e1044f…`, run 2 `828abdb5…`, klaim builder `9a5da79a…`, padahal seed,
   snapshot bot (`f39a996d…`), dan `action_log_sha256` identik di semua
   run. Jadi `result_sha256` mengandung sesuatu yang berubah per invokasi
   (bukan output bot) dan **bukan** penanda determinisme yang valid.
   Penanda determinisme yang benar — `action_log_sha256` — identik di
   semua run (builder + 2 run saya). Klaim builder soal result_sha256
   tidak bisa dipakai sebagai pembanding.
2. **Ukuran snapshot 101.147 byte / 10 file vs klaim 90.611 / 9.**
   Worktree saat ini berisi 10 file (termasuk `.makefun/owner.json` +
   4 file laporan tak-ter-commit); jumlah byte file-file itu 101.013
   (snapshot menghitung 101.147 — selisih 134 byte, tidak ditelusuri).
   Kode yang akan di-submit saja jauh lebih kecil: `main.ts` 6.728 +
   `solver.mjs` 31.008 + `LICENSE` 1.095 + `.makefun/owner.json` 57
   ≈ **38.888 byte — jauh di bawah batas 1 MiB**. Bila koordinator
   me-commit, sebaiknya hanya file kode (+ laporan) yang masuk.

## 2. Determinisme — 4× direct run `node main.ts` (practice set)

`MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=/tmp/v3-test-outX`

| run | output | wall | user (CPU) |
|---|---|---|---|
| 1 | out1 | 30,7 dtk | — |
| 2 | out2 | 39,7 dtk | — |
| 3 | out1 (tulis ulang) | 51,7 dtk | 30,9 dtk |
| 4 | out2 (tulis ulang) | 44,5 dtk | 29,2 dtk |

`diff -r /tmp/v3-test-out1 /tmp/v3-test-out2` → **kosong (byte-identik)**,
dicek 2× (setelah run 1–2 dan setelah run 3–4). rc=0 di semua run,
stdout/stderr kosong. Panjang solusi direct run = [16,18,18,20,17,19,20,
19,20,17] — sama persis dengan grade-local.

## 3. RISIKO TIMEOUT — penilaian kunci (diukur, bukan asumsi)

Batas grader (dari `rules/instance.yaml`): **1 CPU, 512 MB, wall 60 dtk
untuk seluruh set**. Timeout = skor 0 di semua kolom dan, di bawah
Force_Last, menggantikan v2 yang bekerja. Jadi pertanyaannya: apakah v3
lebih dekat ke 60 dtk daripada v2?

### Pengukuran CPU time (user time, tidak terpengaruh beban mesin)

| | v3 | v2 (dari `git show HEAD:` ke /tmp, tidak sentuh repo) |
|---|---|---|
| run A | 30,9 dtk | 32,7 dtk |
| run B | 29,2 dtk | 27,9 dtk |
| **rata-rata** | **~30,0 dtk** | **~30,3 dtk** |

**Klaim builder "v3 user ~34 dtk vs v2 ~26–28 dtk (+~20%)" TIDAK
tereproduksi.** Dalam pengukuran berpasangan saya, v3 dan v2
**tidak dapat dibedakan** (~30 dtk user, selisih dalam noise).
Wall time kedua versi sama-sama didominasi beban mesin ini (4 vCPU,
load 1,6–4,6 saat pengujian; wall v3 30,7–51,7 dtk, wall v2 40,8–66,5
dtk — rentangnya tumpang tindih). Flag grade-local pun tidak stabil:
run 1 `wall_budget_over_half`, run 2 tanpa flag — flag itu cermin beban
mesin saat itu, bukan sifat v3.

### Penilaian

- **Risiko relatif v3 vs v2: ~nol.** Budget node global IDENTIK (300M),
  solver IDENTIK, biaya per-node IDENTIK; satu-satunya delta adalah
  overhead per-attempt (v3 ~105 attempt stage B vs ~20 di v2) — dan
  pengukuran CPU menunjukkan overhead itu tidak terukur (bahkan sedikit
  lebih rendah di sampel saya). Tidak ada alasan mekanis v3 lebih lambat
  di grader.
- **Risiko absolut: sama dengan yang sudah ditanggung v2 — dan v2
  LULUS grading live** (skor live 702.936 tercatat di leaderboard).
  Bukti empiris itu lebih kuat daripada kalibrasi "grader ~2× lebih
  lambat" di FIX-REPORT §4: bila kalibrasi 2× itu harfiah, v2 (~30 dtk
  CPU di sini) akan mendarat ~60 dtk di grader dan nyaris gagal — tapi
  v2 nyatanya lolos, jadi entah kalibrasi itu pesimistis, entah margin
  v2 memang tipis. Apa pun itu, **v3 duduk di titik yang sama dengan
  v2**: tidak lebih aman, tidak lebih berbahaya.
- **Batas atas CPU deterministik:** budget node 300M mengikat kerja
  total; di scored set (kubus lain) program tidak bisa bekerja lebih
  dari budget itu, jadi waktu CPU punya batas atas yang sama seperti v2.
  (Bila kubus scored lebih mudah, stage B berhenti lebih awal dan
  program selesai lebih cepat.)
- **Kesimpulan risiko: risiko timeout TIDAK mengubah rekomendasi.**
  Bukan alasan mempertahankan v2. Satu-satunya skenario buruk adalah
  bila margin absolut v2 di grader memang sudah <5 dtk — itu tidak bisa
  saya ukur dari sini, dan berlaku sama untuk v2 maupun v3.

## 4. Verifikasi solusi dengan checker kit

Menggunakan checker resmi kit
(`program/scorer/checker/check.mjs` + `cube.mjs`, par dari
`practice/reference/manifest.json`): **10/10 solusi v3 valid dan
menyelesaikan kubusnya.** Poin yang dihitung ulang checker = skor
grade-local persis (v3 721.246; kontrol v2 702.936 — reproduksi v2
terkonfirmasi lewat jalur independen ini juga).

| id | par | move | poin checker |
|---|---|---|---|
| i001 | 14 | 16 | 812.500 |
| i002 | 15 | 18 | 755.556 |
| i003 | 14 | 18 | 683.951 |
| i004 | 14 | 20 | 592.000 |
| i005 | 16 | 17 | 908.651 |
| i006 | 14 | 19 | 634.349 |
| i007 | 14 | 20 | 592.000 |
| i008 | 15 | 19 | 698.615 |
| i009 | 16 | 20 | 712.000 |
| i010 | 15 | 17 | 822.837 |

## 5. Pemeriksaan kode (baca saja)

- `git log`: HEAD `c3bb594` (v2). `git status`: **hanya `main.ts`
  modified**; file tak-ter-commit: `BUILD_REPORT-v3.md`, `README.md`,
  `SIM_JUDGE_REPORT.md`, `SUBMIT_REPORT.md`, `TEST_REPORT.md` (v2).
- **`solver.mjs` identik v2**: `git diff --quiet -- solver.mjs` kosong;
  sha256 `a27a13320836e986656b25cd5904f77ab7702fa2da0cfbfd2ee356c280f89bce`
  = sha256 `git show HEAD:solver.mjs` ✅ (cocok klaim builder).
- **`main.ts` hanya mengubah stage B**: diff vs HEAD 80 penambahan /
  55 penghapusan — komentar + konstanta B1/B2 (`STAGE_B1_BUDGET`
  150M @ cap 2M, `STAGE_B2_BUDGET` 150M @ cap 5M) + fungsi
  `stageBPhase()` menggantikan loop `while` tunggal v2 (cap 15M).
  Stage A, `GLOBAL_BUDGET` 300M, `PER_CUBE_BUDGET` 60M, `FLOOR` 14
  tidak berubah. sha256 main.ts
  `488ed465948a030834b2b2b7afca3fd7c4980b3a36d1bd7a322e2d0abb19fa0e`
  (6.728 byte) ✅ cocok klaim builder.
- **Tidak ada pembacaan jam/file di luar /input /output /tmp:**
  grep `Date|performance.now|Math.random|fetch(|http|child_process|
  Worker|spawn` di `main.ts` + `solver.mjs` → **nol hit** kecuali
  `process.env.MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR` (jalur yang
  dipasang harness, diizinkan starter). Single-threaded (tanpa
  worker/cluster). Import hanya `node:fs`, `node:path` + `./solver.mjs`.
- **Ukuran repo ≤ 1 MiB** ✅ (snapshot 101.147 byte; kode saja ~38,9 KB).

## 6. Temuan

### Kritis
Tidak ada.

### Sedang
1. **Gerbang +30.000 tidak tercapai.** v3 721.246 vs target ≥733.000 —
   kurang 11.754. Perbaikan +18.310 nyata dan terverifikasi, tapi
   builder sendiri mengakui hasil berkumpul di 715–721k pada 12
   eksperimen alokasi; sisa gap ke top genuine (828.887 / 835.615)
   ~108–114k tidak tertutup. Keputusan submit tetap layak karena
   gerbang itu target internal, bukan syarat bounty — tapi harus
   disampaikan jujur ke user.
2. **Regresi per-instance vs v2:** i002 17→18 (−67.281) dan i007 19→20
   (−42.349). Net tetap +18.310 berkat i003/i005/i010. Ini varians
   alokasi, bukan bug — tapi artinya keunggulan v3 di scored set
   (kubus baru) bersifat ekspektasi, bukan jaminan per kubus. Mekanisme
   perbaikan (lebih banyak kombinasi dicoba dengan budget sama, tanpa
   data practice yang dihafal) principled dan seharusnya menggeneralisasi;
   tidak ada lookup/hafalan di kode.

### Kecil
3. Komentar `main.ts` menyebut skor v3 "at ~28 s wall here" — tidak
   akurat di bawah beban (terukur 30,7–51,7 dtk wall; user ~30 dtk).
   Kosmetik; tidak memengaruhi grading.
4. `result_sha256` grade-local tidak stabil antar-invokasi (lihat §1) —
   jangan dipakai sebagai pembanding antar run; pakai
   `action_log_sha256`.
5. Ukuran snapshot (101.147/10 file) ≠ klaim builder (90.611/9) — karena
   file laporan tak-ter-commit ikut ter-snapshot; bukan masalah, tapi
   commit submit sebaiknya hanya file kode (+ laporan ini).

## 7. Perbandingan v3 vs v2 (ringkas)

| | v2 (terverifikasi) | v3 (terverifikasi) |
|---|---|---|
| grade-local | 702.936 | **721.246 (+18.310)** |
| panjang total | 187 | **184 (−3)** |
| answered / passed | 10/10 / 1 | 10/10 / 1 |
| determinisme | byte-identik (TEST_REPORT v2) | byte-identik (4× direct run) |
| checker kit | 10/10 valid, 702.936 | 10/10 valid, 721.246 |
| CPU time (user) | ~30,3 dtk (2 run) | ~30,0 dtk (2 run) |
| node budget global | 300M | 300M (sama) |
| solver.mjs | — | identik v2 |
| gerbang +30.000 | — | **tidak tercapai (−11.754)** |
| gap ke top genuine 828.887 | −125.951 | −107.641 |

## 8. Yang TIDAK dilakukan

Tidak ada commit, push, atau submit (sesuai tugas). Direktori
`~/workspace/makefun/rubiks-cube-solver/` tidak disentuh. File
sementara pengujian hanya di `/tmp` (`v3-grade*.json`,
`v3-test-out1/2`, `v2-test/`, `v2-test-out1/` — salinan v2 dari
`git show HEAD:` untuk kontrol waktu, repo tidak diubah).

---
*Tester independen — 2 Des 2026 ~13:40 WIB. Verdict: **LAYAK SUBMIT**.*
