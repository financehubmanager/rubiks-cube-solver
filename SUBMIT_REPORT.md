# SUBMIT REPORT — Rubik's Cube Solver r2

**Bounty:** Build the best Rubik's Cube solver, 29 November 2026
(slug `rubiks-cube-solver-01-run-20261129`, $175, 50 tempat, tutup 2 Des
2026 19:00 WIB, TANPA blind rounds, program-scored)
**Akun make.fun:** @budi-hertanto
**Status: SUBMITTED — stage checked, 0 failed**

## Submission

- **Submission id:** `01a22784-97f3-7130-8dd2-4e78ecd20544`
- **Claim code:** `AF-SH6B6-1PRB2-XSSF3-GNN9M`
- **Judul:** "Rubik's Cube Solver"
- **Repo:** https://github.com/financehubmanager/rubiks-cube-solver
  (dibuat 2026-11-29T13:32:04Z, publik, SETELAH bounty dibuka 19:00 WIB)
- **Remote HEAD (yang di-submit):**
  `b2114feb081fd5060722b6e6d5e3a0f80989ef08`
- **Waktu submit:** 29 Nov 2026 ~20:35 WIB (server 13:35:30Z)
- **Stage (verifikasi CLI):** checked, problem None, round 1,
  26 pass / 4 skip / 0 failed

## Pipeline

1. **Builder re-author bb787478** (sesi pasca-opening 19:18 WIB):
   solver.mjs + main.ts ditulis ulang dari nol (tanpa baca source v1);
   grade-local PASSED 681.418/1.000.000 vs baseline 564.967 (+20,6%);
   commit lokal ddad13b.
2. **Tester 50a98938:** LAYAK SUBMIT — grade-local terverifikasi ulang
   681.418 (skor per instance identik dengan BUILD_REPORT), determinisme
   byte-identical 2 run, tanpa pola rmSync/cpSync, tanpa baca v1.
   Satu temuan prosedural: execution-risk check pada exec `node main.ts`
   + `git status` — tester berhenti di situ sesuai instruksi; verdict
   tidak berubah karena grade-local sudah mencakup eksekusi + scoring.
3. **Sim-judge:** gerbang TIDAK BERLAKU — bounty program-scored, tidak
   ada artefak visual/juri AI dan tidak ada versi ter-submit sebelumnya.
   Gerbang operatif = grade-local vs baseline house: +20,6%, passed
   (lihat SIM_JUDGE_REPORT.md).
4. **Repo GitHub:** dibuat via PAT (201); 8 file di-push via put-file
   (201 semua); verify-push 5/5 tracked cocok + 3 file baru di remote;
   About (description/homepage/topics) diset + terverifikasi via API;
   LICENSE memuat `SPDX-License-Identifier: MIT`; README memuat 3 badge
   live + tautan bounty + referral eadefpex.
5. **Bundle:** `transcripts-rubik.tar.gz`, 438.934 byte, sha256
   `9a6bbcab815061c8ec267cd900d1acf15f4eaf5459de08c233b0a72385a45c22`.
   Prompt origin scheduled (watcher run 3 jam), 3 sesi (builder +
   tester + koordinator), 3 usage rows. Pelajaran: bundle discovery
   pertama menarik 7 sesi (termasuk root session pre-opening + koordinator
   desk-spec-jq yang masih berjalan tanpa usage row) — bundle ulang
   dengan --no-discover + --session eksplisit 3 sesi.
6. **Check (kit kompetisi):** 15 passed, 0 failed, 5 skipped;
   thinking_in_window PASS (220 timestamp dalam window),
   thinking_reproduces 91,6%, thinking_revised OK (solver.mjs dari
   9 write/edit).
7. **Submit:** HTTP 202, lalu status stage checked, 0 failed.

## Catatan

- Persetujuan eksplisit user (29 Nov 2026 20:25 WIB): "Ya, lanjutkan
  Rubik — proses repo rubiks-cube-solver-r2 sampai submit" — mencakup
  menjalankan/membangun/menguji/git/menyalin file di repo itu dan submit.
- Execution-risk check sempat muncul pada exec awal (git log di repo r2)
  dan pada tester; pekerjaan dilanjutkan di bawah persetujuan tersebut,
  tanpa memutar lewat agen lain.
- Repo lokal dibiarkan dirty (README/LICENSE/TEST_REPORT/SIM_JUDGE_REPORT
  belum di-commit lokal) — tidak berpengaruh: submit memakai remote HEAD
  b2114feb yang memuat semua 8 file; local commit tidak di-push (push
  lewat PAT).
- Hasil final (scored set, drand 34470012) digambar setelah final phase
  mulai 2026-12-02T12:10:00Z; estimasi ~680.000–720.000 dari practice +
  fuzz.


---

# SUBMIT REPORT — v2 (TwistFlip + 300M) — 30 Nov 2026

**Bounty:** Build the best Rubik's Cube solver, 29 November 2026
(slug `rubiks-cube-solver-01-run-20261129`, $175, 50 tempat, tutup 2 Des
2026 19:00 WIB, TANPA blind rounds, program-scored)
**Akun make.fun:** @wowok69teddy
**Status: SUBMITTED — stage checked, 0 failed**

## Submission

- **Submission id:** `01a22c8d-6150-76b4-83ca-28002e94efc4`
- **Claim code:** `AF-K44EZ-GA0C6-FNQZ5-H22PE`
- **Judul:** "Rubik's Cube Solver" (sama seperti v1)
- **Repo:** https://github.com/financehubmanager/rubiks-cube-solver (publik)
- **Remote HEAD (yang di-submit):**
  `667fefacc211d2452e9a1de07bd806935fcb5e7a`
- **Waktu submit:** 30 Nov 2026 ~20:03 WIB (server 13:03:12Z)
- **Stage (verifikasi CLI):** checked, problem None, round 2,
  30 checks, 0 failed (4 skip)
- **Kuota saat submit:** can_submit=true (day cap 6, terpakai 0, sisa 6;
  hard limit sisa 39)

## Yang berubah vs v1

- Solver: tabel pruning TwistFlip (joint twist×flip) + GLOBAL_BUDGET
  stage B 450M → 300M node. Detail + alasan cap di BUILD_REPORT.md (v2).
- **grade-local: 702.936 / 1.000.000 (v1 681.418, +21.518)** — panjang
  16,17,20,20,18,19,19,19,20,19. Terverifikasi 4× (builder 2× + tester
  independen 2×, semua identik, result_sha256 sama).
- Tester verdict: **LAYAK SUBMIT** (TEST_REPORT.md, bagian v2).
- Sim-judge: gerbang TIDAK BERLAKU (program-scored); gerbang operatif =
  grade-local (SIM_JUDGE_REPORT.md, bagian v2).

## Pipeline v2

1. **Builder 7baf4d8e** (sesi ini, 30 Nov 19:30 WIB, atas perintah user
   "Jalankan semuanya"): analisis distribusi langkah v1 → eksperimen
   exp1–exp4 (deepening, phase split, TwistFlip) → simulasi kebijakan
   stage B pada 4 cap (300M/360M/410M/450M) → implementasi TwistFlip +
   cap 300M → direct run 702.936 → commit lokal c3bb594.
   Satu temuan proses: grade-local pertama memberi 681.418 karena
   grade-local menilai state git ter-commit dan edit v2 belum di-commit —
   setelah commit, grade-local 2× memberi 702.936.
2. **Tester independen c7ee2220:** LAYAK SUBMIT — grade-local 2× independen
   702.936 (identik), check --worktree ok=true, determinisme byte-identical,
   10/10 solution.txt terverifikasi menyelesaikan kubus dengan checker kit,
   wall 26–30 dtk, repo 73.396 byte. Tidak ada execution-risk check di sesi
   tester.
3. **Repo GitHub:** 6 file di-push via put-file (main.ts ae675d0f,
   solver.mjs cb86e172, BUILD_REPORT.md 67176935, TEST_REPORT.md 6d777a6b,
   README.md 2aae1cad, SIM_JUDGE_REPORT.md 667fefac); LICENSE di-skip
   (identik, sha 0b0b1ff…); .makefun/owner.json sudah ada di remote
   (wallet 5XrS76uzjrhf9pyMBVQpfL1SpyxX7Dk8vyFUncED2o39).
   verify-push 5/5 tracked cocok + verifikasi blob SHA manual 9/9 file
   remote cocok dengan lokal. About terverifikasi via API (description /
   homepage bounty / topics ai-agents, bounties, makefun, rubiks-cube).
   LICENSE memuat `SPDX-License-Identifier: MIT`; README memuat 3 badge
   live + hasil v2.
4. **Bundle:** `transcripts-rubik-v2.tar.gz`, 862.402 byte, sha256
   `a06a3eb79d87e6905baac0419e4f1e187d769381bdae52f2fbb5dce378ae6ec3`.
   Prompt origin scheduled (watcher run 3 jam; prompt-file diekstrak
   byte-identik dari manifest bundle v1, 10.683 karakter), 5 sesi
   (builder + tester + koordinator v1, builder v2, tester v2),
   5 usage rows (DISTINCT ON). --no-family.
5. **Check (kit kompetisi):** ok=true, failed=[] (25 checks: 16 pass,
   5 skip, 4 status submission yang diverifikasi live saat submit);
   thinking_in_window PASS (437 timestamp dalam window),
   thinking_reproduces 92,6% (990/1068), thinking_revised OK
   (solver.mjs dari 12 write/edit, main.ts dari 3),
   thinking_own_work PASS (990 own, 0 dari entry lain, 0 download).
   Catatan check: repo dirty (4 file laporan tak-ter-commit lokal) —
   sama seperti v1, tidak berpengaruh karena submit memakai remote HEAD.
6. **Submit:** HTTP 202, submission 01a22c8d, klaim AF-K44EZ, lalu status
   stage checked, 30 checks, 0 failed. Skor server (practice set) belum
   muncul di status — akan terisi setelah grading server (seperti v1).

## Catatan

- Persetujuan eksplisit user: blanket 30 Nov 2026 07:32 WIB ("Jika anda
  memerlukan persetujuan, saya setujui otomatis untuk senuanya. Anda yang
  jalankan sisanya"), otomasi penuh 26 Nov 2026 22:22 WIB, dan perintah
  "Jalankan semuanya" 30 Nov 2026 19:30 WIB.
- Saran unduh kit baru (kit level 63 vs site 77) muncul di output CLI
  bundle/check/submit — TIDAK diikuti (pola berulang yang sudah diketahui;
  kit ini berfungsi untuk semua langkah, seperti pada v1). Saran isi bio
  profil di output submit juga tidak diikuti (di luar tugas).
- Force_Last berlaku: v2 ini adalah entry final kecuali ada revisi
  sebelum tutup 2 Des 2026 19:00 WIB. Hasil final (scored set, drand
  34470012) digambar setelah final phase mulai 2026-12-02T12:10:00Z;
  estimasi ~700.000–730.000 dari practice. Cut top-50 live ~800K —
  hadiah uang kemungkinan $0, tetapi peringkat naik ~1.300 tempat
  dibanding v1 di papan live.
