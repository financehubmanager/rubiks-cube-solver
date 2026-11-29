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
