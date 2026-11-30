// main.ts — entry point (Node 22, erasable TypeScript: this file is plain
// JavaScript). Reads /input/<id>/cube.txt for every instance in the set and
// writes /output/<id>/solution.txt (move names separated by spaces).
//
// Two stages, both budgeted purely in search nodes (never by wall clock),
// so two executions of this program on the same set are byte-identical:
//  * Stage A: a first solution of at most 22 moves in each of the six
//    variants (three vertical axes x the cube and its inverse); the
//    shortest wins. The plain UD orientation gets a larger budget so the
//    set is always answered.
//  * Stage B: improvement. Cubes are taken worst-first; each is re-solved
//    with a strictly shorter target until it reaches the par floor of 14
//    moves or its node budget is spent.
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
// Stage B budgets (search nodes). Attempts are capped small: most real
// improvements are found in well under a million nodes, while a failed
// attempt burns its whole budget, so small caps spread the work over all
// cubes and variants instead of sinking it into hopeless attempts.
// v2: the TwistFlip table makes most attempts EXHAUST their search space
// (typically 7-14M nodes) instead of aborting at the 15M cap, so the
// global budget is now the binding constraint. It is set to 300M nodes:
// the simulated practice score is 702,936 (+21.5 over v1) at ~28 s wall
// here, versus 730,415 at 450M/~39 s — the extra 27 points are not worth
// the timeout risk on the grader's 60 s wall (a timeout scores 0 on every
// column and, under Force_Last, replaces the working v1 entry). The live
// top-50 cut is ~800K, out of reach at either budget, so the safe budget
// is the right one.
const GLOBAL_BUDGET = 300000000;
const PER_CUBE_BUDGET = 60000000;
const PER_ATTEMPT_BUDGET = 15000000;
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

// Stage B: improve worst-first, round-robin so every cube gets attempts
// (a single cube's failed attempts used to eat the whole global budget
// before the better cubes were ever tried). Each pass tries one variant
// per cube, starting from the variant that produced its current best,
// rotating afterwards. A cube stops when it reaches the par floor or its
// own cap.
let globalSpent = 0;
const cubeState = new Map();
for (const { id } of cubes) {
  cubeState.set(id, { spent: 0, nextVariant: bestVariant.get(id) ?? 0 });
}
while (globalSpent < GLOBAL_BUDGET) {
  let anyAttempt = false;
  const order = [...cubes].sort(
    (a, b) => best.get(b.id).length - best.get(a.id).length,
  );
  for (const { id, cube } of order) {
    if (globalSpent >= GLOBAL_BUDGET) break;
    const st = cubeState.get(id);
    if (best.get(id).length <= FLOOR || st.spent >= PER_CUBE_BUDGET) continue;
    const budget = Math.min(
      PER_ATTEMPT_BUDGET,
      PER_CUBE_BUDGET - st.spent,
      GLOBAL_BUDGET - globalSpent,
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

for (const { id } of cubes) {
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moveNames(best.get(id)) + '\n');
}
