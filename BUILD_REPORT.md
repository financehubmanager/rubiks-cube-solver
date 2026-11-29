# BUILD REPORT — rubiks-cube-solver-01-run-20261129 (REWRITE, sesi pasca-opening)

**Bounty:** Build the best Rubik's Cube solver, 29 November 2026
(slug `rubiks-cube-solver-01-run-20261129`, hadiah $175, 50 tempat: #1 $35;
entries tutup 2 Des 2026 19:00 WIB; TIDAK ada blind round)
**Akun make.fun:** @budi-hertanto
**Builder:** ditulis ulang & diverifikasi 29 Nov 2026 (sesi ini dimulai
19:18 WIB, SETELAH bounty dibuka 19:00 WIB)
**Status: SIAP TESTER** — tidak ada blocker yang diketahui.

## Kenapa tulis ulang

Solver v1 dibangun di sesi yang dimulai 07:20 WIB, SEBELUM bounty dibuka
19:00 WIB — transkrip sesi itu tidak lolos check `thinking_in_window`,
sehingga v1 tidak bisa di-submit. Repo ini (`rubiks-cube-solver-r2`) adalah
penulisan ulang dari nol di sesi ini. TIDAK ADA file source v1 yang dibaca,
dibuka, atau disalin — hanya `BUILD_REPORT.md` v1 (prosa desain) dan
dokumen kit yang dibaca. Semua kode di bawah ditulis fresh di sesi ini.

## Yang dibangun

`solver.mjs` (29.817 byte) + `main.ts` (4.635 byte) — solver kubus 3×3×3
Node 22 (main.ts adalah JavaScript polos dalam file `.ts`, hanya modul
bawaan Node, tanpa dependensi, tanpa install saat runtime). Membaca
`/input/<id>/cube.txt` (string facelet 54 huruf, urutan Kociemba U,R,F,D,L,B)
dan menulis `/output/<id>/solution.txt` (nama move dipisah spasi, metrik
half-turn).

Pendekatan (kode ditulis sendiri dari deskripsi publik algoritma dan
geometri kubus; tidak menyalin kode entry lain maupun kode kit):

1. **Model kubus sendiri** — state cubie (cp/co/ep/eo), parse/toFacelets,
   inversi state/move. Face turn DITURUNKAN dari geometri facelet 3D:
   tiap facelet punya posisi + normal; turn memutar facelet layer-nya
   −90° terhadap normal face; move sebagai cubie state diperoleh dari
   facelet hasil putaran. Diverifikasi byte-identik dengan tabel BASIC
   kit untuk keenam face.
2. **Two-phase Kociemba** — koordinat twist (2187), flip (2048), slice
   FRtoBR (11880), URFtoDLF (20160), URtoDF (20160), slice-permutation
   (24), parity (2). Ranking kombinasi colex + Lehmer ditulis sendiri.
   Move table dibangun dengan set→apply→get; pruning table via BFS
   antrean eksplisit. Pencarian: iterative deepening phase-1 + IDA*
   phase-2, dihitung dalam node pencarian (bukan jam) sehingga
   deterministik. Level terdalam DFS di-inline (tanpa call rekursif).
3. **Pruning phase-1 memakai KOMBINASI slice saja (495)** — bukan slice
   penuh (11880). Temuan kalibrasi: heuristik permutasi slice hampir
   tidak menambah informasi (twist/flip mendominasi pruning) — jumlah
   node stage A praktis identik (42,49M vs 42,53M) — sementara BFS tabel
   penuh menelan ~17 dtk dan tabel kombinasi <1 dtk. Tabel phase-1
   di-seed dari seluruh goal set (kombinasi 494, twist/flip 0) sehingga
   nilainya jarak eksak ke goal set di proyeksi = admissible.
   Tabel phase-2 (slice-perm × URFtoDLF dan slice-perm × URtoDF,
   masing-masing 483.840 entri) di-seed dari solved.
4. **Enam varian per kubus** — tiga pilihan sumbu vertikal (U/D, R/L, F/B)
   × kubus dan inversnya. Rotasi kubus diimplementasikan sebagai
   KONJUGASI state (`R·C·R⁻¹`, face relabelling), bukan rotasi fisik —
   rotasi fisik memindahkan centre dan menghasilkan state yang
   back-mapping-nya salah (bug yang ditemukan & diperbaiki, lihat bawah).
   Solusi dipetakan kembali ke kubus asli (back-mapping move terverifikasi
   menyelesaikan kubus asal dengan checker kit).
5. **Dua tahap di `main.ts`:**
   - Tahap A: first-solution (≤22 langkah) di keenam varian; varian
     terpendek menang (cap 8M node untuk orientasi UD biasa, 2M/varian
     lain, agar selalu menjawab).
   - Tahap B: perbaikan round-robin worst-first — tiap pass mencoba satu
     varian per kubus (mulai dari varian terbaiknya, lalu berotasi), target
     strictly-lebih-pendek, berhenti bila panjang ≤14 (lantai par).
     Budget node global 450M, maks 60M/kubus, 15M/attempt. Cap attempt
     kecil disengaja: kebanyakan perbaikan nyata ditemukan <1M node,
     sementara attempt gagal menghabiskan seluruh budgetnya — cap kecil
     menyebarkan kerja ke semua kubus/varian, bukan menenggelamkannya
     ke attempt yang hopeless.

## Hasil verifikasi (practice set, scorer kit + grade-local)

| instance | par | panjang | poin (×1.000) |
|---|---|---|---|
| i001 | 14 | 16 | 812.500 |
| i002 | 15 | 19 | 698.615 |
| i003 | 14 | 20 | 592.000 |
| i004 | 14 | 20 | 592.000 |
| i005 | 16 | 18 | 832.099 |
| i006 | 14 | 19 | 634.349 |
| i007 | 14 | 20 | 592.000 |
| i008 | 15 | 19 | 698.615 |
| i009 | 16 | 20 | 712.000 |
| i010 | 15 | 20 | 650.000 |

- **Scorer kit resmi: skor 681.418 / 1.000.000 — passed=1, answered=10/10.**
- **Baseline house two-phase 1.0.0 di practice set yang sama: 564.967**
  (angka dari BUILD_REPORT v1, dijalankan dari `baselines/two-phase/`).
  → Entry mengalahkan baseline **+116.451 poin (+20,6%)**. Syarat hadiah
  (skor > baseline house) terpenuhi dengan margin besar.
- **Tahap A saja** (first-solution 6 varian, tanpa perbaikan): panjang
  19,21,21,22,18,21,22,20,21,21 — skor ≈ 616.000. Tahap B menambah
  ~65.000 (i001 19→16, i002 21→19, i004 22→20, i006 21→19,
  i007 22→20, i008 20→19).
- **Fuzz solver inti:** 60 kubus acak (distribusi generator kit: scramble
  16–18 langkah, tanpa tetangga pembatal), solve first-solution 6 varian:
  **0 gagal**, panjang rata-rata 20,58, maks 22, rata-rata ~4,1M node.
  Setiap solusi diverifikasi dengan `Cube` kit (implementasi independen).
- **Konsistensi move table:** 300 kubus acak — transisi twist/flip/slice
  via move table == komputasi langsung dari cubie state (0 mismatch);
  100 state G1 — transisi URFtoDLF/URtoDF/slice-perm/parity via move
  table == komputasi langsung (0 mismatch).
- **Determinisme:** 2 run penuh `main.ts` byte-identical di semua 10
  instance practice set (diff kosong; sha256 solution.txt identik).
  Tidak ada pembacaan jam, file di luar /bot /input /output /tmp,
  atau environment sebagai sumber variasi.
- **Waktu run:** 25,1 dtk (mesin ini, single-thread CPU-bound) — di bawah
  batas 60 dtk grader (1 CPU). Margin ~2,4×. Pada CPU grader 2× lebih
  lambat ≈ 50 dtk, tetap di bawah batas. Build tabel hanya 0,7 dtk
  (tahap B memakai ~21 dtk dari total).
- **Memori:** peak RSS 106 MB (diukur dari /proc selama run penuh) —
  jauh di bawah batas 512 MB grader.
- **Ukuran repo:** 35.574 byte total (solver.mjs 29.817 + main.ts 4.635 +
  LICENSE 1.065 + .makefun/owner.json 57; + laporan ini) — jauh di bawah
  batas 1 MiB (1.048.576).
- **Format output:** `solution.txt` ≤ 1024 byte, nama move valid
  (scorer kit menerima semua 10).

## Kalibrasi budget (practice set)

| global budget | per kubus | per attempt | skor | waktu |
|---|---|---|---|---|
| 300M node | 40M | 10M | 676.556 | 18,0 dtk |
| 450M node | 60M | 15M | **681.418** | **25,1 dtk** |
| 600M node | 80M | 20M | 685.653 | 32,0 dtk |

Dipilih **450M / 60M / 15M**: gain dari 600M hanya +4 poin untuk +7 dtk,
sementara 450M masih memberi margin ~2,4× terhadap batas 60 dtk.
Keuntungan membesar terutama datang dari attempt yang menemukan perbaikan
cepat (<1M node); attempt gagal menghabiskan cap-nya tanpa hasil.

## Bug yang ditemukan & diperbaiki selama pembangunan

1. **`EDGE_FACELET[9]` (FL) salah: `[21, 40]` bukan `[21, 41]`**
   (f('L',6) = 36+5). Akibat: parse facelet gagal / salah piece untuk
   edge FL. Perbaiki: `[21, 41]`; parse kini cocok byte-identik dengan
   `Cube.fromFacelets` kit di semua 10 kubus practice.
2. **Turn memutar SELURUH kubus, bukan satu layer** — rotasi −90° tentang
   normal face diterapkan ke semua 54 facelet, sehingga face D ikut
   berputar pada U-turn. Perbaiki: hanya facelet dengan
   `axis·posisi == +1` (layer yang berputar) yang dipermutasi.
3. **Rotasi varian memakai rotasi fisik (`R·C`), bukan konjugasi
   (`R·C·R⁻¹`)** — rotasi fisik memindahkan centre sehingga kubus
   varian bukan scramble yang sama dengan face terelabel; back-mapping
   move gagal verifikasi untuk varian sumbu R/L dan F/B (4 dari 10 kubus
   practice gagal verifikasi kit). Perbaiki: konjugasi via string
   facelet `S''[j] = ρ(S[R⁻¹(j)])` (posisi dipermutasi invers + huruf
   warna di-relabel oleh image face). Setelah perbaikan, U-turn
   terkonjugasi rotasi RL menjadi L-turn (dan FB menjadi B-turn) persis
   seperti teori, dan keenam varian back-mapping-nya terverifikasi
   menyelesaikan kubus asal.

## File

- `solver.mjs` — solver two-phase + model kubus (29.817 byte)
- `main.ts` — driver 6 varian + 2 tahap (4.635 byte)
- `LICENSE` — MIT (1.065 byte, disalin dari starter kit)
- `.makefun/owner.json` — claim wallet akun (57 byte)
- `BUILD_REPORT.md` — laporan ini

## Yang belum diverifikasi

- Skor pada **scored set** (round drand 34470012, digambar setelah final
  phase mulai 2026-12-02T12:10:00Z) — tidak bisa diketahui sebelum final.
  Estimasi dari practice + fuzz: ~680.000–720.000.
- `makefun check` / submit / bundle — langkah berikutnya, bukan builder.
- Uji di Node persis server (grade-local mencatat server memakai
  Node v26.13.1; mesin ini Node v24.22.1; main.ts hanya memakai erasable
  TS + modul bawaan, solver.mjs JS polos — kompatibel).
- Solver ini **bukan optimal solver**: solusi 16–20 langkah vs par
  14–16. Perbaikan lebih lanjut butuh move-ordering yang lebih baik
  atau pruning yang lebih kuat, bukan sekadar budget node lebih besar —
  pada practice set, attempt 15M node sudah tidak menemukan perbaikan
  untuk i003 (20), i009 (20), i010 (20).

## Catatan untuk tester

- Perintah uji: `MAKEFUN_INPUT_DIR=<kit>/practice/input
  MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts`, lalu scorer dengan
  `MAKEFUN_OUTPUT_DIR=/tmp/out MAKEFUN_REFERENCE_DIR=<kit>/practice/reference
  MAKEFUN_SCORES_DIR=/tmp/scores node <kit>/program/scorer/score.ts`.
- grade-local: `node <kit>/cli/makefun.mjs grade-local --kit <kit>
  --bot <repo> --driver process` (butuh commit; atau `--worktree`).
- Perhatian utama: waktu run di CPU tunggal (25 dtk di sini) dan
  apakah ada kubus final yang jauh lebih lambat; serta skor final
  pada scored set.
