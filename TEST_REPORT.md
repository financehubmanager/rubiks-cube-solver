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
