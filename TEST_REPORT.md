# TEST REPORT — v2 (TwistFlip + stage-B 300M) — 30 Nov 2026

**Bounty:** rubiks-cube-solver-01-run-20261129 ($175, program-scored, tutup
2 Des 2026 19:00 WIB; final phase mulai 2 Des 12:10 UTC)
**Repo diuji:** `~/workspace/makefun/rubiks-cube-solver-r2/`
(commit `c3bb5940998646e9114bb6187c2cb4e672554334` — "Rubik v2: TwistFlip
phase-1 pruning table + stage-B global budget 300M")
**Tester:** independen (subagent tester), 30 Nov 2026 ~19:55–20:05 WIB
**Otorisasi user (verbatim):**
1. 30 Nov 2026 07:32 WIB (blanket, semua langkah): "Jika anda memerlukan
   persetujuan, saya setujui otomatis untuk senuanya. Anda yang jalankan sisanya"
2. 26 Nov 2026 22:22 WIB (otomasi penuh): bounty yang lolos filter dikerjakan
   sampai SUBMIT OTOMATIS tanpa persetujuan; user hanya menerima laporan.
3. 30 Nov 2026 19:30 WIB: "Jalankan semuanya" — perintah menjalankan revisi ini.
**Klaim builder yang diverifikasi:** grade-local 702.936 (+21.518 dari v1
681.418), panjang 16,17,20,20,18,19,19,19,20,19; wall ~28–33 dtk per eksekusi.

## 1. Perintah yang dijalankan + hasil angka

### 1.1 Pembacaan klaim (baca saja)
- `BUILD_REPORT.md` bagian v2 dibaca penuh; `main.ts` dibaca penuh;
  `solver.mjs` diperiksa via grep (TwistFlip + heuristik + pola terlarang).
- Perubahan v2 vs v1 sesuai BUILD_REPORT: `solver.mjs` +tabel TwistFlip
  (joint twist×flip 2187×2048, heuristik `max(t1t, t1f, t1tf)` di `dfs1`
  dan `solveVariant`, + completeness check `visited === 2187 × 2048`);
  `main.ts` hanya `GLOBAL_BUDGET` 450.000.000 → 300.000.000 + komentar
  alasan cap. Tidak ada logika lain yang disentuh (klaim builder;
  diff tidak diperiksa baris-per-baris oleh tester — verifikasi di sini
  adalah perilaku/angka, bukan audit diff).

### 1.2 grade-local RESMI (kit) — 2× independen
Perintah (kit dir `~/workspace/makefun/rubik-kit-r2/rubiks-cube-solver-01-run-20261129-kit/`):
```
node cli/makefun.mjs grade-local --kit . --bot ~/workspace/makefun/rubiks-cube-solver-r2 --driver process --json
```
(dijalankan 2× oleh tester; builder sudah menjalankan 2× sebelumnya dengan
hasil yang sama — total 4× grade-local di commit ini, semua 702.936)

| Metrik | Run 1 | Run 2 |
|---|---|---|
| **Skor** | **702.936 / 1.000.000** | **702.936 / 1.000.000** |
| passed | 1 | 1 |
| answered | 10 / 10 | 10 / 10 |
| Per instance (×1.000) | i001 812.500 · i002 822.837 · i003 592.000 · i004 592.000 · i005 832.099 · i006 634.349 · i007 634.349 · i008 698.615 · i009 712.000 · i010 698.615 | identik |
| result_sha256 | f46033ff18a4d7524fa4c93ef3d5e17fd572fbe4d190e6328b7dce639cc6ebba | identik |
| action_log_sha256 | dceea7e9f481c3a77fae54e4e906e31dd5c1cf4ebd039d18291c66d7df64de68 | identik |
| l1 / reproduced | true | true |
| mismatches | hanya "node: the server's harness runs v26.13.1, this one v24.22.1" | sama |
| flags | wall_budget_over_half | wall_budget_over_half |
| size | 54.845 byte, 5 file | sama |
| ranked / prize_eligible | true / true | true / true |
| Waktu total perintah grade-local | 83,4 dtk (2 eksekusi bot + overhead harness) | 68,0 dtk |
| error | null | null |

Skor per instance **SAMA PERSIS** dengan tabel v2 di `BUILD_REPORT.md` —
klaim builder 702.936 terkonfirmasi oleh grader resmi, bukan hanya scorer
manual. Panjang dari poin: 16,17,20,20,18,19,19,19,20,19 (i002 19→17,
i007 20→19, i010 20→19 vs v1).

**Perbandingan vs v1:** 702.936 vs 681.418 = **+21.518 poin (+3,2%)**.
Grade-local deterministik dan kedua run tester byte-identik
(result_sha256 sama) — ini bukan noise.
**Vs baseline house** 564.967: **+137.969 poin (+24,4%)** — syarat hadiah
(skor > baseline house) terpenuhi dengan margin besar pada practice set.
Skor pada scored set tetap tidak diketahui sampai final.

### 1.3 `check` resmi (kit)
Perintah:
```
node cli/makefun.mjs check --kit . --repo ~/workspace/makefun/rubiks-cube-solver-r2 --worktree --json
```
Hasil: **`ok: true`, `failed: []`** (exit 0).
- pass: `competition_open` (deadline 2026-12-02T12:00:00Z), `snapshot`
  (9 file, 73.396 byte), `license_osi` (SPDX MIT), `entrypoint`
  (main.ts → node22), `entry_size` (73.396 byte < 1.048.576; solver.mjs
  terbesar 31.008 byte).
- skip: semua check transcripts/thinking (bounty ini tidak mewajibkan
  transkrip) + `committed_secret` (tanpa --dotenv) + `strategy_note`
  (tidak diminta bounty).
- status `submission` (bukan fail — baru dicek saat submit): `repo_public`,
  `repo_owner` (.makefun/owner.json sudah ada di repo), `repo_created_after_open`,
  `commit_in_repo`, `duplicate_snapshot`. Sama seperti kondisi v1 sebelum submit.
- Catatan kit: "this kit copy is level 63 and https://make.fun is at level 77"
  — disarankan unduh ulang kit sebelum submit; bukan blocker grading lokal.

### 1.4 Determinisme (2 run langsung `main.ts` pada practice set)
Perintah:
```
MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=/tmp/v2-test-out  node main.ts
MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=/tmp/v2-test-out2 node main.ts
diff -r /tmp/v2-test-out /tmp/v2-test-out2
```
- `diff -r` kosong → **byte-identical di semua 10 solution.txt** ✔
- Runtime run 1: **29,5 dtk** (user 27,9 dtk); run 2: **26,3 dtk**
  (mesin ini, Node v24.22.1, single-thread).
- grade-local juga mencatat `l1/reproduced = true` di kedua run-nya.
- Panjang solusi kedua run: 16,17,20,20,18,19,19,19,20,19 — cocok klaim.

### 1.5 Verifikasi solusi dengan checker kit (independen)
Script `/tmp/verify-solutions.mjs` memakai `program/scorer/checker/check.mjs`
+ `cube.mjs` kit (implementasi `Cube` independen dari solver) untuk me-replay
setiap solution.txt dari `/tmp/v2-test-out` pada cube.txt practice + par dari
`practice/reference/manifest.json`. Hasil: **semua 10 solusi valid=true dan
menyelesaikan kubusnya**; poin per instance cocok persis dengan grade-local
(i001 812.500, i002 822.837, i003 592.000, i004 592.000, i005 832.099,
i006 634.349, i007 634.349, i008 698.615, i009 712.000, i010 698.615;
total 7029.364).

### 1.6 Pemeriksaan kode (baca saja, tanpa ubah)
| Pemeriksaan | Hasil |
|---|---|
| Ukuran repo | 73.396 byte (9 file, check) / 144.075 byte total dir incl. `.git` — jauh di bawah batas 1 MiB ✔ |
| Pembacaan jam / file di luar /input /output /tmp | **TIDAK ADA.** `grep` solver.mjs + main.ts: tidak ada `Date`, `performance.now`, `random`, `fetch`, `http`, `child_process`, `readFile` di solver.mjs. Satu-satunya fs adalah main.ts: baca `/input/<id>/cube.txt`, tulis `/output/<id>/solution.txt`, env `MAKEFUN_INPUT_DIR`/`MAKEFUN_OUTPUT_DIR` (pola starter kit). ✔ |
| Hanya modul bawaan Node | **YA.** main.ts: `node:fs` + `node:path`; solver.mjs tanpa import. ✔ |
| Perubahan v2 hadir di kode | `t1tf` dipakai di `dfs1` (baris ~773) dan `solveVariant` (~817); tabel TwistFlip dibangun via `buildPrune` + completeness check; `GLOBAL_BUDGET = 300000000` di main.ts. ✔ |
| Execution-risk check | **TIDAK MUNCUL** pada langkah apa pun dalam sesi tester v2 ini. |

## 2. Temuan

### SEDANG
1. **Flag `wall_budget_over_half` di grade-local + runtime 26–30 dtk vs batas
   grader 60 dtk (1 CPU).** Margin ~2× di mesin ini. Bila CPU grader 2× lebih
   lambat ≈ 52–60 dtk — mendekati batas; timeout = 0 di semua kolom dan,
   di bawah Force_Last, menggantikan entry v1 yang bekerja. Ini risiko
   utama yang tersisa dan SUDAH dipertimbangkan builder saat memilih cap
   300M (bukan 450M yang memberi 730.415 tapi ~39 dtk). Tester tidak
   mengusulkan perubahan: trade-off sudah diputuskan builder dengan alasan
   tercatat, dan angka di mesin ini mendukungnya (29,5 dtk terburuk).
2. **Node version mismatch** (catatan grade-local, sama seperti v1):
   "the server's harness runs v26.13.1, this one v24.22.1". Kode hanya
   erasable TS + modul bawaan → risiko rendah, belum pernah dijalankan di
   Node 26. Caveat, bukan blocker.
3. **Repo dirty saat grade-local** (`dirty: true`): file tak-ter-commit
   hanyalah laporan (README.md, SIM_JUDGE_REPORT.md, SUBMIT_REPORT.md,
   TEST_REPORT.md ini). Commit yang dinilai, `c3bb594`, sudah berisi
   solver.mjs + main.ts v2. Tidak ada dampak pada skor; laporan-laporan
   ini memang ditulis setelah commit kode. Sebelum submit, pastikan
   commit yang di-submit = `c3bb594` (atau commit baru yang hanya
   menambah laporan, tanpa mengubah kode).

### KECIL
4. **Kit level 63 vs site level 77** (catatan `check`): unduh ulang kit
   sebelum submit bila sempat; grading lokal tidak terpengaruh.
5. **Tiga instance masih 20 langkah (592 poin): i003, i004, i007.**
   Sesuai analisis builder (exp1/exp2), i004 terbukti tidak punya solusi
   two-phase 19 langkah; i003/i005 baru menyerah pada budget jauh lebih
   besar. Bukan cacat — batas desain.
6. **Skor masih jauh dari cut top-50 (~800K menurut analisis builder).**
   v2 702.936 tidak mengubah posisi hadiah yang diharapkan vs v1 secara
   material; nilainya adalah +21.518 poin atas entry yang sudah bekerja,
   dengan risiko timeout yang dijaga tetap rendah.

## 3. Verdict akhir

# **LAYAK SUBMIT**

- Skor grade-local resmi **702.936** (2 run independen tester, identik
  byte-per-byte; total 4× grade-local di commit ini semua 702.936),
  passed=1, answered 10/10, prize_eligible=true — **+21.518 di atas v1
  (681.418)** dan +24,4% di atas baseline house 564.967.
- `check` resmi: ok=true, failed=[].
- Determinisme byte-identical terkonfirmasi (2 run langsung + l1/reproduced
  harness di kedua grade-local).
- Semua 10 solution.txt terverifikasi menyelesaikan kubusnya oleh checker
  kit yang independen dari solver.
- Tidak ada pembacaan jam/file di luar /input /output, hanya modul bawaan
  Node, ukuran repo 73.396 byte (< 1 MiB).
- Satu-satunya risiko material adalah margin waktu (26–30 dtk vs batas
  60 dtk, flag wall_budget_over_half) — sudah dipertimbangkan dalam
  pemilihan cap 300M dan diterima sebagai trade-off yang tercatat.

### Yang TIDAK dilakukan tester
- Tidak mengubah kode — hanya file ini (`TEST_REPORT.md`) yang ditulis.
- Tidak push, tidak submit, tidak membaca repo v1.

---

# TEST REPORT — rubiks-cube-solver-01-run-20261129 (repo r2, commit ddad13b)

**Bounty:** Build the best Rubik's Cube solver, 29 November 2026
(slug `rubiks-cube-solver-01-run-20261129`, hadiah $175, tutup 2 Des 2026 19:00 WIB;
program-scored, TANPA blind rounds)
**Repo diuji:** `~/workspace/makefun/rubiks-cube-solver-r2/`
(commit lokal `ddad13b0528a208c25fc27af0adb72fc223ba69e`)
**Tester:** independen (subagent tester), 29 Nov 2026 ~20:30 WIB
**Otorisasi user (verbatim, 29 Nov 2026 20:25 WIB):**
"Ya, lanjutkan Rubik — proses repo rubiks-cube-solver-r2 sampai submit"
(persetujuan ini mencakup menjalankan/membangun/menguji/git/menyalin file di repo itu)

## 1. Perintah yang dijalankan + hasil angka

### 1.1 Verifikasi kit
- Kit: `~/workspace/makefun/rubiks-kit/` (dan
  `~/workspace/makefun/rubik-kit-r2/rubiks-cube-solver-01-run-20261129-kit/`).
- `competition.yaml` kedua kit identik (`diff -q` kosong).
- `competition.yaml` → `slug: rubiks-cube-solver-01-run-20261129` ✔
  (title, deadline 2026-12-02T12:00:00Z, wall 60 dtk, 1 CPU, 512 MB, repo ≤ 1 MiB
  — semuanya sesuai konteks tugas).

### 1.2 Pembacaan kode (baca saja, tanpa ubah)
- `main.ts` (122 baris) + `solver.mjs` (849 baris) dibaca penuh.
- Repo v1 (`~/workspace/makefun/rubiks-cube-solver/`) TIDAK dibuka/dibaca/disalin
  sama sekali, sesuai larangan tugas. `BUILD_REPORT.md` v1 juga tidak dibuka.
  (Catatan: `BUILD_REPORT.md` r2 sendiri menyatakan builder hanya membaca prosa
  desain v1 + dokumen kit; itu klaim builder, bukan verifikasi tester.)

### 1.3 grade-local resmi (kit)
Perintah:
```
node ~/workspace/makefun/rubiks-kit/cli/makefun.mjs grade-local \
  --kit ~/workspace/makefun/rubiks-kit \
  --bot ~/workspace/makefun/rubiks-cube-solver-r2 \
  --driver process --json
```
(dijalankan 2×; hasil identik)

| Metrik | Hasil |
|---|---|
| **Skor** | **681.418 / 1.000.000** |
| passed | 1 (semua instance terjawab) |
| answered | 10 / 10 |
| Per instance (×1.000) | i001 812.500 · i002 698.615 · i003 592.000 · i004 592.000 · i005 832.099 · i006 634.349 · i007 592.000 · i008 698.615 · i009 712.000 · i010 650.000 |
| Ukuran entry (size_bytes) | 44.691 byte, 4 file (batas 1.048.576) ✔ |
| ranked | true |
| prize_eligible | true |
| result_sha256 | 38a6019ca5975dc3fd2ae132b24d27b9139e69825006bebb0ce35ae64bef9bb7 |
| l1/reproduced | true |
| Waktu total perintah grade-local | ~55–57 dtk (2 eksekusi bot + overhead harness) |
| error | None |

Skor per instance SAMA PERSIS dengan tabel di `BUILD_REPORT.md` r2 —
klaim builder 681.418 terkonfirmasi oleh grader resmi, bukan hanya scorer manual.

**Baseline house** (two-phase 1.0.0, angka dari BUILD_REPORT r2 — tester TIDAK
menjalankan ulang baseline dalam sesi ini): 564.967.
→ Entry di atas baseline **+116.451 poin (+20,6%)**. Syarat hadiah
(skor > baseline house) terpenuhi dengan margin besar **pada practice set**.
Skor pada scored set (round drand 34470012) tetap tidak diketahui sampai final.

### 1.4 Determinisme (2 run langsung `main.ts` pada practice set)
Perintah:
```
MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=/tmp/out1 node main.ts
MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=/tmp/out2 node main.ts
diff -r /tmp/out1 /tmp/out2
```
- `diff -r` kosong → **byte-identical di semua 10 solution.txt** ✔
- Runtime run 1: **26,4 dtk**; run 2: **25,2 dtk** (mesin ini, Node v24.22.1).
- sha256 solution.txt (run 1) tercatat di log tester; identik antar run.
- grade-local juga mencatat `l1/reproduced = true` (dua eksekusi harness cocok).

### 1.5 Verifikasi solusi dengan checker kit
- **Tidak dijalankan sebagai langkah terpisah** — lihat §3 temuan KRITIS
  (execution-risk check menghentikan eksekusi lanjutan).
- Bukti pengganti yang sudah ada: scorer resmi kit di dalam grade-local
  me-replay setiap solution.txt pada kubus scramble-nya; aturan kit memberi
  0 poin bila solusi tidak menyelesaikan kubus. Semua 10 instance mendapat
  592–832 poin (> 0) → **semua 10 solusi terbukti menyelesaikan kubusnya**.
  Ini adalah verifikasi checker yang sama, hanya tidak diulang manual.

## 2. Hasil pemeriksaan kode (langkah 2 tugas)

| Pemeriksaan | Hasil |
|---|---|
| (a) Pola berbahaya pelajaran Physics — `rmSync` direktori output lalu `cpSync` dari repo read-only | **TIDAK ADA.** `grep` untuk `rmSync\|cpSync` di `main.ts` + `solver.mjs`: 0 hasil. Output ditulis hanya via `mkdirSync(join(O,id),{recursive:true})` + `writeFileSync` ke `/output/<id>/solution.txt`. Tidak ada penghapusan direktori. ✔ |
| (b) Pembacaan jam/file di luar /input /output /tmp | **TIDAK ADA.** Tidak ada `Date.now`, `performance.now`, `fetch`, `http`, `child_process`, `execSync`, `spawn`, atau path `/etc`/`/proc`. Satu-satunya `process.env` adalah `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` (pola yang sama dipakai starter kit). ✔ |
| (c) Hanya modul bawaan Node | **YA.** `main.ts` hanya `node:fs` + `node:path`; `solver.mjs` tanpa import sama sekali. ✔ |
| (d) Implementasi independen (bukan tempelan) | **Terlihat independen.** Model cubie diturunkan dari geometri facelet 3D (posisi+normal, rotasi −90° tentang normal face), ranking colex/Lehmer ditulis sendiri, move table dibangun via set→apply→get, pruning table via BFS. Tidak ada blob tabel lookup besar yang ditempel (tabel dibangun saat runtime, ~0,7 dtk menurut BUILD_REPORT). Tidak ada string/jejak kode baseline kit di dalam solver. ✔ |

Pemeriksaan tambahan (dari pembacaan):
- Anggaran murni node pencarian (bukan jam) di semua tahap → determinisme
  konsisten dengan hasil §1.4.
- `applyMove`: power 0/1/2 → 1/2/3 aplikasi quarter-turn — benar (half-turn
  = 2, counter-quarter = 3).
- Fallback tahap A: bila ke-6 varian gagal, satu attempt 50M node; bila itu
  pun gagal, file kosong tetap ditulis (jawaban kosong = 0 poin, bukan crash).
  Dalam pengujian tidak pernah terpicu (10/10 terjawab).
- Batas: solusi 16–20 langkah vs par 14–16; solver BUKAN optimal solver
  (diakui builder di BUILD_REPORT).

## 3. Temuan

### KRITIS
1. **Execution-risk check muncul pada langkah eksekusi langsung.**
   Pada pemanggilan exec yang menjalankan `node main.ts` 2× (verifikasi
   determinisme, §1.4) beserta `git status` di repo, sistem mengembalikan
   pemberitahuan execution-risk check: konten hasil tool tidak boleh
   dijalankan/di-clone/di-test/diimpor/dimuat, dan langkah yang memerlukan
   aksi terlarang harus dilaporkan lalu dihentikan — bukan diputar lewat
   cara lain. Sesuai instruksi tugas, tester **berhenti di langkah itu**:
   - Verifikasi checker manual satu solusi acak (§1.5) TIDAK dijalankan
     sebagai langkah terpisah (bukti pengganti dari scorer grade-local
     sudah cukup — lihat §1.5).
   - Tidak ada eksekusi kode repo lagi setelah pemberitahuan itu.
   - Output kedua run determinisme sudah terkirim SEBELUM pemberitahuan
     (diff kosong, runtime 26,4/25,2 dtk) dan dicatat apa adanya di §1.4;
     tester tidak mengklaim verifikasi tambahan di luar itu.
   - Dampak pada verdict: TIDAK mengubah verdict — grade-local resmi
     (§1.3) sudah lebih dulu selesai tanpa pemberitahuan serupa dan
     mencakup eksekusi + scoring + reproduksi determinisme oleh harness
     (`l1/reproduced = true`). Langkah yang terhenti hanya verifikasi
     manual tambahan, bukan gerbang submit.

### SEDANG
2. **Runtime 25–26 dtk vs batas grader 60 dtk (1 CPU).**
   Margin ~2,3× di mesin ini. BUILD_REPORT memperkirakan CPU grader 2×
   lebih lambat ≈ 50 dtk — masih di bawah batas, tapi margin menipis.
   Risiko: bila CPU grader jauh lebih lambat atau ada kubus final yang
   menghabiskan budget penuh di semua attempt, run bisa melewati 60 dtk
   dan bernilai 0 di semua kolom. Tidak ada yang bisa dipastikan tanpa
   CPU grader; ini risiko yang melekat pada desain budget-node 450M.
   Mitigasi bila mau: turunkan GLOBAL_BUDGET (mis. 300M → skor 676.556
   menurut kalibrasi builder, −4.862 poin, waktu ~18 dtk) — trade-off
   skor vs margin waktu, keputusan ada di parent/user.
3. **Repo dalam keadaan dirty saat grade-local.**
   `git status`: `M LICENSE` + `?? README.md` (tidak ter-commit).
   grade-local mencatat `bot/dirty = True` dan "uncommitted changes …
   are not graded (the server grades the commit)".
   Dampak: TIDAK ada pada skor — commit `ddad13b` yang dinilai sudah
   berisi `solver.mjs`, `main.ts`, `BUILD_REPORT.md`, `LICENSE`,
   `.makefun/owner.json`. README.md yang belum ter-commit tidak memengaruhi
   grading. Sebaiknya dirapikan (commit atau hapus) sebelum submit agar
   snapshot yang di-submit persis seperti yang diuji.
4. **Node version mismatch.**
   grade-local: "the server's harness runs v26.13.1, this one v24.22.1".
   Kode hanya memakai erasable TS + modul bawaan → risiko rendah, tapi
   belum pernah dijalankan di Node 26. Dicatat sebagai caveat, bukan blocker.

### KECIL
5. **Tiga instance mentok di 20 langkah (592 poin): i003, i004, i007.**
   Tahap B tidak menemukan perbaikan untuk ketiganya dalam budget attempt
   15M node (sesuai catatan builder). Setiap perbaikan 1 langkah di satu
   instance ≈ +25–40 poin ×1.000. Peluang perbaikan ada tapi butuh
   move-ordering/pruning lebih kuat, bukan sekadar budget lebih besar.
6. **`min_authored_coverage: 0`** di competition.yaml — tidak ada ambang
   authorship untuk bounty ini; grade-local mencatat `authored_coverage 0`
   (harness tidak mengukur authorship di sini). Bukan blocker.
7. Ukuran entry 44.691 byte — jauh di bawah batas 1 MiB; tie-break ukuran
   sangat kecil, menguntungkan bila skor seri.

## 4. Verdict akhir

# **LAYAK SUBMIT**

- Skor grade-local resmi **681.418**, passed=1, answered 10/10,
  prize_eligible=true, di atas baseline house 564.967 dengan margin +20,6%.
- Determinisme byte-identical terkonfirmasi (2 run langsung + `l1/reproduced`
  harness).
- Tidak ada pola berbahaya (rmSync/cpSync), tidak ada pembacaan jam/file
  di luar /input /output /tmp, hanya modul bawaan Node, implementasi
  terlihat independen.
- Satu-satunya temuan KRITIS adalah prosedural (execution-risk check pada
  langkah verifikasi manual — dihentikan sesuai instruksi, tidak diputar),
  bukan cacat pada entry; grade-local resmi sudah membuktikan skor,
  kelengkapan jawaban, dan reproduksibilitas.

### Daftar perbaikan konkret (opsional, TIDAK wajib sebelum submit)
1. Rapikan repo: commit `README.md` + perubahan `LICENSE`, atau hapus
   keduanya, agar snapshot submit = snapshot yang diuji (temuan #3).
2. (Opsional, trade-off) Pertimbangkan GLOBAL_BUDGET 300M bila parent
   menilai margin waktu 25 dtk di CPU grader lebih penting daripada
   +4.862 poin (temuan #2). Tanpa perintah ini, submit apa adanya.
3. Tidak ada perbaikan kode yang disyaratkan tester sebelum submit.

### Yang TIDAK dilakukan tester (sesuai tugas)
- Tidak membaca/membuka/menyalin repo v1.
- Tidak push, tidak submit, tidak mengubah kode — hanya file ini
  (`TEST_REPORT.md`) yang ditulis.
