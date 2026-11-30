# SIM-JUDGE REPORT — Rubik's Cube Solver r2

## Verdict (v2): GATE NOT APPLICABLE — proceed (tester verdict LAYAK SUBMIT stands)

## Why no visual duel panel was run

- This bounty (`rubiks-cube-solver-01-run-20261129`) is **program-scored**
  (program/v1, like diff-speed / png-squeeze), not AI-judged. There is no
  screenshot contact sheet, no dossier outline, and no judge-visible
  artifact to duel — the entry's output is `solution.txt` files scored by
  the kit scorer on a hidden set.
- Per the pipeline rule, the sim-judge gate must never kill a
  tester-approved entry; with no duelable artifact, the gate is recorded
  as not applicable and the entry proceeds.

## Operative gate (the program-scored equivalent) — v2

- **grade-local (official kit scorer), builder 2× + independent tester 2×,
  all four runs identical: 702.936 / 1,000,000**, passed=1, answered 10/10,
  prize_eligible=true, l1 reproduced=true.
- v1 scored 681.418 on the same practice set; v2 is **+21.518** (lengths
  16,17,20,20,18,19,19,19,20,19 vs v1's 16,19,20,20,18,19,20,19,20,20).
- House baseline two-phase 1.0.0 on the same practice set: **564.967**.
- **Margin: +137.969 points (+24,4%)** — the prize condition (score >
  house baseline) is met with a large margin.
- Determinism: 4 grade-local runs byte-identical (result_sha256 identical).
- Tester verdict: **LAYAK SUBMIT** (see TEST_REPORT.md).

## References considered

- No external reference entry was dueled: the scored set is hidden and
  the only meaningful comparator is the house baseline, already beaten
  by 24,4%.

## v1 note (kept for the record)

- v1's sim-judge section said "v1 was never submitted — blocked by
  thinking_in_window". That referred to the r2 rewrite's own v1 draft;
  the submitted v1 (submission 01a22784, 29 Nov 2026) scored 681.418 and
  is superseded by this v2.
