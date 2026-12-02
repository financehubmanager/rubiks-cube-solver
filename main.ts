// main.ts — entry point (Node 22, erasable TypeScript: this file is plain
// JavaScript). Reads /input/<id>/cube.txt for every instance in the set and
// writes /output/<id>/solution.txt (move names separated by spaces).
//
// Three stages, all budgeted purely in search nodes (never by wall clock),
// so two executions of this program on the same set are byte-identical:
//  * Stage A: a first solution of at most 22 moves in each of the six
//    variants (three vertical axes x the cube and its inverse); the
//    shortest wins. The plain UD orientation gets a larger budget so the
//    set is always answered.
//  * Stage B: improvement in TWO phases with different per-attempt caps
//    (v3). B1 is a broad sweep with a SMALL cap (2M nodes): most real
//    improvements are found in well under a million nodes, while a failed
//    attempt burns its whole cap, so a small cap spreads the budget over
//    far more (cube, variant) combinations. B2 is a deep phase with a
//    5M cap for the improvements that need a deeper search. Both phases
//    are worst-first round-robin, share one per-cube cap (60M) and one
//    variant rotation, and together spend exactly the 300M global budget.
//    Cubes are taken worst-first; each attempt re-solves with a strictly
//    shorter target until it reaches the par floor of 14 moves or its
//    node budget is spent.
//
// No file, clock or environment reads besides the input/output directories
// the harness mounts (MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR, as the
// starter does). Only Node built-ins are used.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  parseFacelets,
  createSolver,
  solveWithVariants,
  rotateCube,
  invertCube,
  unrotateMoves,
  invertMoveSeq,
  moveNames,
} from './solver.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Stage A budgets per variant (index 0 is the plain UD orientation).
const STAGE_A_BUDGETS = [8000000, 2000000, 2000000, 2000000, 2000000, 2000000];
const STAGE_A_MAX_TOTAL = 22;
// Stage B budgets (search nodes). v2 used a single 15M per-attempt cap;
// with the TwistFlip table most attempts EXHAUST their search space
// (typically 7-14M nodes) instead of aborting at the cap, so the global
// budget was the binding constraint and only ~20 (cube, variant) attempts
// were ever tried. v3 splits stage B into a broad sweep (B1, 2M cap) and
// a deep phase (B2, 5M cap): the small cap tries ~5x more combinations
// for the same nodes, and the deep phase still catches improvements that
// need more than 2M nodes. Measured on the practice set (grade-local):
// v2 single-cap 15M = 702,936; B1-only 2M = 715,552; B1+B2 (this file) =
// 721,246. The global budget stays 300M nodes: the simulated practice
// score is 721,246 at ~28 s wall here, versus 730,415 at 450M/~39 s —
// the extra points are not worth the timeout risk on the grader's 60 s
// wall (a timeout scores 0 on every column and, under Force_Last,
// replaces the working entry). The live top-50 cut is ~800K, out of
// reach at either budget, so the safe budget is the right one.
const GLOBAL_BUDGET = 300000000;
const PER_CUBE_BUDGET = 60000000;
const STAGE_B1_BUDGET = 150000000;
const STAGE_B1_CAP = 2000000;
const STAGE_B2_BUDGET = 150000000;
const STAGE_B2_CAP = 5000000;
// Par floor: no cube is improved past this length (par is 14..16).
const FLOOR = 14;

const solver = createSolver();
const ids = readdirSync(I).sort();
const cubes = [];
for (const id of ids) {
  const s = readFileSync(join(I, id, 'cube.txt'), 'utf8');
  cubes.push({ id, cube: parseFacelets(s) });
}

const best = new Map();
const bestVariant = new Map();
for (const { id, cube } of cubes) {
  const r = solveWithVariants(solver, cube, STAGE_A_BUDGETS, STAGE_A_MAX_TOTAL);
  if (r.moves) {
    best.set(id, r.moves);
    bestVariant.set(id, r.variant);
  } else {
    // Fallback: one long attempt in the plain orientation; an empty answer
    // is still a valid file if even that fails (it never has in testing).
    const retry = solver.solveVariant(cube, 50000000, STAGE_A_MAX_TOTAL);
    best.set(id, retry.moves ?? []);
  }
}

// Stage B: improvement, worst-first round-robin so every cube gets
// attempts (a single cube's failed attempts used to eat the whole global
// budget before the better cubes were ever tried). Each pass tries one
// variant per cube, starting from the variant that produced its current
// best, rotating afterwards. A cube stops when it reaches the par floor
// or its own cap. One phase = one round-robin run with a fixed
// per-attempt cap and a fixed phase budget; phases share the global
// budget, the per-cube spent counters and the variant rotation, so a
// variant tried (and failed) in B1 is not retried first in B2.
let globalSpent = 0;
const cubeState = new Map();
for (const { id } of cubes) {
  cubeState.set(id, { spent: 0, nextVariant: bestVariant.get(id) ?? 0 });
}
function stageBPhase(phaseBudget, perAttempt) {
  let spent = 0;
  while (spent < phaseBudget && globalSpent < GLOBAL_BUDGET) {
    let anyAttempt = false;
    const order = [...cubes].sort(
      (a, b) => best.get(b.id).length - best.get(a.id).length,
    );
    for (const { id, cube } of order) {
      if (spent >= phaseBudget || globalSpent >= GLOBAL_BUDGET) break;
      const st = cubeState.get(id);
      if (best.get(id).length <= FLOOR || st.spent >= PER_CUBE_BUDGET) continue;
      const budget = Math.min(
        perAttempt,
        PER_CUBE_BUDGET - st.spent,
        GLOBAL_BUDGET - globalSpent,
        phaseBudget - spent,
      );
      if (budget <= 0) continue;
      anyAttempt = true;
      const vi = st.nextVariant;
      st.nextVariant = (vi + 1) % 6;
      const rot = (vi / 2) | 0;
      const inv = vi % 2;
      let vcube = rotateCube(cube, rot);
      if (inv === 1) vcube = invertCube(vcube);
      const r = solver.solveVariant(vcube, budget, best.get(id).length - 1);
      st.spent += r.nodes;
      globalSpent += r.nodes;
      spent += r.nodes;
      if (r.moves) {
        let moves = unrotateMoves(r.moves, rot);
        if (inv === 1) moves = invertMoveSeq(moves);
        if (moves.length < best.get(id).length) {
          best.set(id, moves);
          bestVariant.set(id, vi);
        }
      }
    }
    if (!anyAttempt) break;
  }
  return spent;
}
// B1: broad sweep, small cap. B2: deep phase, larger cap.
stageBPhase(STAGE_B1_BUDGET, STAGE_B1_CAP);
stageBPhase(STAGE_B2_BUDGET, STAGE_B2_CAP);

for (const { id } of cubes) {
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moveNames(best.get(id)) + '\n');
}
