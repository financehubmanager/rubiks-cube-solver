# SIM-JUDGE REPORT — Rubik's Cube Solver r2

## Verdict: GATE NOT APPLICABLE — proceed (tester verdict LAYAK SUBMIT stands)

## Why no visual duel panel was run

- This bounty (`rubiks-cube-solver-01-run-20261129`) is **program-scored**
  (program/v1, like diff-speed / png-squeeze), not AI-judged. There is no
  screenshot contact sheet, no dossier outline, and no judge-visible
  artifact to duel — the entry's output is `solution.txt` files scored by
  the kit scorer on a hidden set.
- There is **no previously submitted version** to duel against (v1 was
  never submitted — blocked by thinking_in_window, session pre-opening).
- Per the pipeline rule, the sim-judge gate must never kill a
  tester-approved entry; with no duelable artifact and no prior version,
  the gate is recorded as not applicable and the entry proceeds.

## Operative gate (the program-scored equivalent)

- **grade-local (official kit scorer), re-verified by independent tester:**
  **681.418 / 1,000,000**, passed=1, answered 10/10, prize_eligible=true.
- House baseline two-phase 1.0.0 on the same practice set: **564.967**.
- **Margin: +116.451 points (+20,6%)** — the prize condition (score >
  house baseline) is met with a large margin.
- Determinism: 2 full runs byte-identical (`l1/reproduced = true`).
- Tester verdict: **LAYAK SUBMIT** (see TEST_REPORT.md).

## References considered

- No external reference entry was dueled: the scored set is hidden and
  the only meaningful comparator is the house baseline, already beaten
  by 20,6%.
