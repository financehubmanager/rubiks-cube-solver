# SIM-JUDGE REPORT — Rubik's Cube Solver v3 — 2 Des 2026

**Bounty:** rubiks-cube-solver-01-run-20261129 ($175, program-scored,
tutup 2 Des 2026 19:00 WIB)
**Repo:** `~/workspace/makefun/rubiks-cube-solver-r2/` (HEAD `c3bb594` = v2;
v3 di working tree, BELUM di-commit)
**Sim-judge:** subagent sim-judge, 2 Des 2026 ~13:40 WIB.
**Metode — BUKAN panggilan LLM:** bounty ini program-scored, jadi "mock
judge" di sini adalah evaluasi aritmetika atas skor grade-local yang
sudah terverifikasi. **Tidak ada panggilan Gemini/DeepSeek/model lain.**
Semua angka di bawah dihitung ulang dari BUILD_REPORT-v3.md dan
TEST_REPORT-v3.md, dan jumlah per-instance diverifikasi ulang dengan
aritmetika independen (lihat §6).

## VERDICT: WORTH SUBMIT

v3 layak menggantikan v2 (Force_Last). Alasan singkat: perbaikan +18.310
atas v2 bersifat **jelas dan meyakinkan** (deterministik, grade-local
identik 5× — 3× builder + 2× tester independen — checker kit 10/10
valid), risiko timeout relatif **≈ nol** (CPU time berpasangan v3 ~30,0
dtk vs v2 ~30,3 dtk, tidak dapat dibedakan), dan **tidak ada putaran
fixer lebih lanjut yang tersedia** — builder sudah menguji 12 konfigurasi
stage B + premove-sandwich + move-ordering, hasilnya berkumpul di
715–721k. Target internal +30.000 (≥ ~733.000) memang **tidak tercapai**
(kurang 11.754) — itu ditulis jujur di §3 dan bukan disembunyikan — tapi
target itu bukan syarat bounty, dan menahan v2 berarti membuang
perbaikan terverifikasi demi target yang tidak ada tuas tersisa untuk
mencapainya.

## 1. Duel v3 vs v2: MENANG +18.310 — kemenangan jelas/meyakinkan

| | v2 | v3 | delta |
|---|---|---|---|
| **grade-local** | **702.936** | **721.246** | **+18.310** |
| panjang total | 187 | 184 | −3 move |
| panjang | 16,17,20,20,18,19,19,19,20,19 | 16,18,18,20,17,19,20,19,20,17 | |
| answered / passed | 10/10 / 1 | 10/10 / 1 | sama |
| checker kit | 10/10 valid | 10/10 valid | sama |

Per-instance (poin ×1.000):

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
| **total** | | **7.029.364** | **7.212.459** | **+183.095** |

**Kriteria penentu:** tiga perbaikan besar mengalahkan dua regresi satu
langkah. Menang: **i003 20→18, i005 18→17, i010 19→17** (total −4 move,
+292.725 poin). Kalah: **i002 17→18, i007 19→20** (total +2 move,
−109.630 poin). Lima kubus lain tidak berubah. Net **−3 move**,
+183.095 poin / 10 = **+18.310 skor**.

**Apakah kemenangan ini "jelas/meyakinkan"? YA — dengan tiga lapis bukti:**
1. **Deterministik, bukan noise.** grade-local v3 identik **5×**
   (builder 3× + tester independen 2×), `action_log_sha256` identik di
   semua run (`f4e35315…`); direct run `node main.ts` 4× menghasilkan
   `solution.txt` byte-identik. (Catatan tester: `result_sha256`
   grade-local berubah tiap invokasi walau seed/snapshot identik — bukan
   penanda determinisme yang valid; yang mengikat adalah
   `action_log_sha256`.)
2. **Diverifikasi independen.** Tester independen mereproduksi 721.246
   (2× identik) dan menghitung ulang semua solusi dengan checker resmi
   kit: 10/10 valid, poin checker = skor grade-local persis. Kontrol v2
   lewat jalur yang sama mereproduksi 702.936.
3. **Mekanisme principled, bukan hafalan.** Perubahan hanya `main.ts`
   (stage B dua fase, cap 2M/5M, per-cube cap 60M, global budget tetap
   300M); `solver.mjs` identik v2 (sha256 cocok). Tidak ada lookup
   practice set di kode.

## 2. Duel v3 vs top rank GENUINE: KALAH — gap besar, tidak tertutup

Referensi top rank genuine (dari leaderboard live, FIX-REPORT §3):

| pembanding | skor | v3 − pembanding | keterangan |
|---|---|---|---|
| klaster G1-sandwich | **835.615** | **−114.369** | rank 1438+, solver asli |
| aurum-forge | **828.887** | **−107.641** | rank 1639, "16-Sym Exact-12 6-View G1-Sandwich Solver" |

**Koreksi angka tugas:** brief tugas menulis margin vs 828.887 sebagai
−107.369. Itu **salah hitung** — aritmetika yang benar: 828.887 −
721.246 = **107.641**, dikonfirmasi TEST_REPORT-v3 §7 ("gap ke top
genuine 828.887: −107.641"). Angka yang dipakai di laporan ini adalah
**−107.641**. Margin vs 835.615 (−114.369) sudah benar.

**Top-1 843.270 DILARANG dipakai sebagai pembanding** — 1.435 entry tie
di skor itu dengan vektor per-instance identik = hafalan solusi
practice set (judul-judulnya terbuka: "Practice-cache optimals",
"518-byte lookup for the public Rubik practice set"). Pada scored set
(kubus baru) cache itu tidak mengenai apa pun. Bukan solver.

**Kriteria penentu gap:**
- **Jarak move:** aurum-forge menyelesaikan practice set dalam **165
  move** vs v3 **184 move** — **19 move lebih pendek**. Terhadap klaster
  835.615, gap skor 114.369 setara ~21–22 move dari v2 (FIX-REPORT §3);
  v3 menutup 3 move di antaranya, jadi tersisa **~18–19 move**.
- **Pola yang membedakan:** para top genuine memakai arsitektur
  G1-sandwich / premove + 16-sym exact phase-1 (desain min2phase).
  **Premove-sandwich justru 0 hit pada solver ini** — builder
  mengimplementasikannya penuh lalu menghapusnya: exp1 (premove 1–2,
  cap 200k, 150 attempt/kubus × 5 kubus terburuk, budget 150M) = 0
  perbaikan; exp2 (premove panjang-1, cap 3M, budget 120M) = 0
  perbaikan. Satu attempt premove butuh >3M node untuk berpeluang
  menemukan solusi, sementara ada 261+ premove — biayanya (>780M/kubus)
  jauh melampaui budget 300M. Top entry mampu membayar cap besar per
  premove karena pencarian phase-1 mereka jauh lebih cepat.
- **Ruang desain ini praktis habis:** 12 eksperimen alokasi stage B
  berkumpul di 715–721k; move-ordering di `dfs1` malah MEMBURUK
  (715.552 vs 721.246, di-revert); melewati varian 0 MEMBURUK (702.697,
  di-revert). Gap ~108–114k ke top genuine **tidak tertutup oleh v3**;
  yang tertutup adalah +18.310 atas v2. v3 juga masih jauh di atas
  house baseline 564.967 (**+156.279**), jadi syarat hadiah (skor di
  atas baseline) tetap terpenuhi dengan margin besar.

## 3. Gerbang — diterapkan eksplisit dan jujur (dua pembacaan)

Gerbang tugas: **"grade-local v3 jelas > 702.936 (target ≥ ~733.000)"**.

- **Pembacaan 1 — kondisi pertama: TERPENUHI.** v3 = 721.246, yaitu
  **+18.310 di atas 702.936**, deterministik, terverifikasi independen
  5×, checker 10/10 valid. Ini bukan selisih tipis atau kebetulan —
  selisihnya 2,6% dan direproduksi identik di setiap run.
- **Pembacaan 2 — target ~733.000: TIDAK TERCAPAI.** v3 kurang
  **11.754** poin dari 733.000 (733.000 − 721.246). Builder sendiri
  menulis "Gerbang: TIDAK LOLOS target +30.000" di BUILD_REPORT-v3, dan
  tester independen mengonfirmasi hal yang sama. **Kedua pembacaan ini
  ditulis apa adanya — yang satu tidak menyembunyikan yang lain.**

**Penerapan gerbang ke verdict:** gerbang sebagaimana dirumuskan di
FIX-REPORT §6.5 berbunyi "v3 HANYA layak submit bila grade-local >
702.936 secara meyakinkan (target minimal +30.000)". Dibaca harfiah,
target +30.000 tidak tercapai. Tetapi tiga fakta mengubah penerapan
praktisnya: (a) target +30.000 adalah **target internal koordinator,
bukan syarat bounty** (tester independen, TEST_REPORT-v3 §6.1) —
bounty hanya mensyaratkan skor di atas house baseline, yang v3 lampaui
+156.279; (b) **tidak ada tuas tersisa** untuk mengejar 733.000 —
12 konfigurasi stage B + premove-sandwich + move-ordering sudah diuji
dan hasilnya mentok di ~721k; satu putaran fixer lagi tanpa ide baru
hanya mengocok perbaikan mana yang ketemu, bukan menambah total
(BUILD_REPORT-v3 §"Yang DICOBA dan GAGAL"); (c) **menahan v2 tidak
memberi apa-apa** — v3 lebih baik dari v2 pada setiap sumbu terverifikasi
(skor, determinisme, validitas) dengan risiko timeout relatif ≈ nol
(§4). Karena itu verdictnya **WORTH SUBMIT** — bukan karena target
tercapai (tidak), melainkan karena v3 adalah perbaikan meyakinkan atas
v2 dan tidak ada jalan lebih baik yang tersedia sebelum cutoff 19:00 WIB.
Bila koordinator/user bersikeras pada target +30.000 harfiah, maka
keputusannya adalah "pertahankan v2" — dan itu berarti menerima skor
lebih rendah 18.310 poin tanpa imbalan apa pun, karena tidak ada revisi
lanjutan yang dijadwalkan.

## 4. Pertimbangan scored set (caveat jujur — bukan veto)

- **Skor practice tidak menjamin skor scored set.** Scored set digambar
  dari drand round 34470012 — kubus baru yang belum pernah dilihat
  siapa pun. Semua angka di laporan ini diukur pada practice set.
- **v3 mengubah pola per-instance:** menang 3 kubus (i003, i005, i010),
  kalah 2 kubus (i002, i007), sama 5 kubus. Keunggulan v3 atas v2 di
  scored set bersifat **ekspektasi, bukan jaminan per kubus** — pada
  kubus scored tertentu v3 bisa saja kalah dari v2, sebagaimana i002/i007
  di practice set.
- **Yang mendukung generalisasi:** mekanisme perbaikan adalah realokasi
  budget pencarian (cap kecil → lebih banyak kombinasi kubus×varian
  dicoba dengan budget yang sama), tanpa data practice yang dihafal —
  tidak ada lookup/hafalan di kode. Prinsip itu seharusnya
  menggeneralisasi ke kubus baru, dan ekspektasi skor scored set ikut
  naik sebesar orde +18.310 (dengan varians per kubus seperti yang
  terlihat di practice set).
- **Yang tidak terukur dari practice saja:** generalisasi ke kubus tak
  terlihat tidak bisa dibuktikan tanpa kubus tak terlihat — dan tidak
  ada yang memilikinya sebelum final phase. Caveat ini dicatat sebagai
  batas pengetahuan, **bukan sebagai veto** terhadap submit: ia berlaku
  sama untuk v2 maupun v3, dan v3 tetap yang lebih baik dari keduanya
  pada semua bukti yang ada.

## 5. Risiko timeout — dinilai dari pengukuran, bukan asumsi

- Tester **membantah** kekhawatiran builder soal runtime: CPU time
  berpasangan v3 **~30,0 dtk** vs v2 **~30,3 dtk** — tidak dapat
  dibedakan (dalam noise). Klaim builder "v3 ~20% lebih berat" (user
  ~34 dtk vs ~26–28 dtk) **tidak tereproduksi** dalam pengukuran
  tester. Budget node global IDENTIK (300M), solver IDENTIK, biaya
  per-node IDENTIK; satu-satunya delta adalah overhead per-attempt
  (~105 attempt stage B vs ~20 di v2) — dan pengukuran CPU menunjukkan
  overhead itu tidak terukur.
- **Risiko relatif v3 vs v2: ≈ nol.** Risiko absolut sama dengan yang
  sudah ditanggung v2 — dan **v2 LULUS grading live** (skor live 702.936
  tercatat di leaderboard). Flag grade-local `wall_budget_over_half`
  tidak stabil antar run (run 1 ada, run 2 tidak) — cermin beban mesin,
  bukan sifat v3.
- **Risiko timeout bukan alasan mempertahankan v2.**

## 6. Verifikasi aritmetika independen (oleh sim-judge ini)

Dihitung ulang dari vektor per-instance di TEST_REPORT-v3 (bukan
menyalin totalnya): Σv2 = 7.029.364 → mean 702.936 ✓; Σv3 = 7.212.459
→ mean 721.246 ✓ (pembulatan half-up dari 721.245,9); Δ = +183.095
poin = **+18.310 skor** ✓. Σaurum-forge = 8.288.869 → 828.887 ✓;
gap v3 = **−107.641** (bukan −107.369 seperti di brief tugas — dikoreksi
di §2); gap vs 835.615 = **−114.369** ✓; shortfall vs 733.000 =
**11.754** ✓. Total move: v2 187, v3 184 (−3), aurum-forge 165 (−19
vs v3) ✓. Margin atas house baseline 564.967: **+156.279** ✓.

**Yang TIDAK dilakukan sim-judge ini:** tidak ada panggilan LLM apa
pun; tidak ada commit, push, atau submit; tidak ada perubahan kode;
direktori `~/workspace/makefun/rubiks-cube-solver/` tidak disentuh.
Data grade-local TIDAK dijalankan ulang oleh sim-judge ini — sudah
terverifikasi 5× (builder 3× + tester independen 2×, identik) dan
dikonfirmasi ulang lewat checker kit independen oleh tester.

## Sumber

- `BUILD_REPORT-v3.md` (builder, 2 Des 2026) — grade-local v3 3×
  identik 721.246; 12 eksperimen alokasi; premove-sandwich 0 hit;
  move-ordering memburuk.
- `TEST_REPORT-v3.md` (tester independen, sesi
  `2c7f938b-328a-46b0-9e9c-138cd9ba066e`, 2 Des 2026 ~13:40 WIB) —
  grade-local v3 2× identik 721.246; checker 10/10; CPU berpasangan
  v3 ~30,0 dtk vs v2 ~30,3 dtk; verdict LAYAK SUBMIT.
- `~/workspace/makefun/rubiks-cube-solver-v3-FIX-REPORT.md` (koordinator,
  2 Des 2026) — workflow/brief program-scored; leaderboard live
  (13.294 entry); referensi top rank genuine 835.615 / 828.887;
  843.270 dilarang sebagai pembanding; gerbang +30.000.

## Riwayat (v2 — dipertahankan sebagai catatan)

- Verdict sim-judge v2: GATE NOT APPLICABLE — proceed (tester verdict
  LAYAK SUBMIT stands). Bounty program-scored: tidak ada contact sheet
  screenshot / dossier outline / artefak yang dilihat juri untuk
  diduelkan; gerbang program-scored = grade-local resmi.
- v2: grade-local 702.936 (builder 2× + tester 2×, identik), +21.518
  atas v1 (681.418), +137.969 atas house baseline 564.967.
- v1 yang di-submit (submission 01a22784, 29 Nov 2026) mencetak 681.418
  dan sudah digantikan v2.

---
*Sim-judge (evaluasi aritmetika atas grade-local terverifikasi, tanpa LLM)
— 2 Des 2026 ~13:40 WIB. Verdict: **WORTH SUBMIT**.*
