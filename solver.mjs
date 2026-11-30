// solver.mjs — Rubik's Cube 3x3x3 two-phase (Kociemba) solver.
// Written from scratch in this session. No code is copied from any other
// entry or from the kit's baseline; the move semantics follow the public
// Kociemba facelet convention (U,R,F,D,L,B order, half-turn metric) that
// the competition's checker defines.
//
// Design:
//  * Cubie model (cp/co/ep/eo). Face turns are DERIVED from 3D facelet
//    geometry: a turn rotates facelet positions by -90 degrees about the
//    face normal, which yields the move as a cubie state.
//  * Coordinates: twist (3^7), flip (2^11), slice FRtoBR (11880),
//    URFtoDLF (20160), URtoDF (20160), slice permutation (24), parity (2).
//    Combination ranks use colex binomial ranking; permutation ranks use
//    Lehmer (factorial) ranking. Both are written here from first principles.
//  * Move tables are built by set -> apply move -> get, so no closed-form
//    move formulas are needed.
//  * Pruning tables are BFS distances in the projected coordinate spaces,
//    seeded from the whole goal set (phase 1) / the solved state (phase 2),
//    hence admissible lower bounds. Phase 1 uses three tables: twist,
//    flip, and the joint (twist, flip) TwistFlip table (v2), whose max
//    with the other two is a strictly stronger heuristic.
//  * Search: iterative-deepening phase-1 DFS + IDA* phase-2 DFS, budgeted
//    purely in search nodes (never by wall clock), so runs are deterministic.
//  * Six solving variants: three vertical axes (U/D, R/L, F/B) x the cube
//    and its inverse, with whole-cube rotations also derived from the 3D
//    facelet geometry.
//
// Only Node built-ins are used. No file, clock or environment reads.

const FACES = 'URFDLB';
const FACE_IDX = { U: 0, R: 1, F: 2, D: 3, L: 4, B: 5 };
// Outward normals, x = right, y = up, z = out of F.
const NORMAL = [
  [0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1],
];
// In-face axes as seen from outside the face, picture oriented as in the
// kit's net (F at the bottom of U's picture, F at the top of D's).
const RIGHT = [
  [1, 0, 0], [0, 0, -1], [1, 0, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0],
];
const DOWN = [
  [0, 0, 1], [0, -1, 0], [0, -1, 0], [0, 0, -1], [0, -1, 0], [0, -1, 0],
];

// Corner/edge facelet tables of the Kociemba facelet string (facelet
// indices: 9*face + (row*3 + col)). Corners URF,UFL,ULB,UBR,DFR,DLF,DBL,DRB;
// edges UR,UF,UL,UB,DR,DF,DL,DB,FR,FL,BL,BR.
const CORNER_FACELET = [
  [8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11],
  [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51],
];
const EDGE_FACELET = [
  [5, 10], [7, 19], [3, 37], [1, 46],
  [32, 16], [28, 25], [30, 43], [34, 52],
  [23, 12], [21, 41], [50, 39], [48, 14],
];
const CORNER_COLOR = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EDGE_COLOR = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];
const SOLVED_FACELETS = 'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB';

const FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800, 39916800, 479001600];
// Binomial coefficients C[n][k] for n <= 12.
const BINOM = [];
for (let n = 0; n <= 12; n++) {
  BINOM.push(new Array(13).fill(0));
  BINOM[n][0] = BINOM[n][n] = 1;
  for (let k = 1; k < n; k++) BINOM[n][k] = BINOM[n - 1][k - 1] + BINOM[n - 1][k];
}

// ---------------------------------------------------------------------------
// Small vector helpers (3-vectors as [x, y, z] integer arrays).
// ---------------------------------------------------------------------------
function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function vscale(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
function vdot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function vcross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}
function vkey(v) { return v[0] + ',' + v[1] + ',' + v[2]; }

// A rotation is given by the images of the basis vectors (rx, ry, rz).
// Apply it to a vector v: v[0]*rx + v[1]*ry + v[2]*rz.
function rotVec(rot, v) {
  const [rx, ry, rz] = rot;
  return [
    v[0] * rx[0] + v[1] * ry[0] + v[2] * rz[0],
    v[0] * rx[1] + v[1] * ry[1] + v[2] * rz[1],
    v[0] * rx[2] + v[1] * ry[2] + v[2] * rz[2],
  ];
}
// Rotation by -90 degrees (right-hand rule) about a unit axis: a face turn
// seen clockwise from outside the face is -90 deg about its outward normal.
function turnRotation(axis) {
  const e = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  // R(v) = axis*(axis.v) - axis x v
  return e.map((b) => vadd(vscale(axis, vdot(axis, b)), vscale(vcross(axis, b), -1)));
}

// Facelet geometry: position and normal of every facelet index.
const FACELET_POS = new Array(54);
const FACELET_NORM = new Array(54);
for (let i = 0; i < 54; i++) {
  const f = (i / 9) | 0;
  const j = i % 9;
  const row = (j / 3) | 0;
  const col = j % 3;
  FACELET_POS[i] = vadd(
    vadd(NORMAL[f], vscale(RIGHT[f], col - 1)),
    vscale(DOWN[f], row - 1),
  );
  FACELET_NORM[i] = NORMAL[f];
}
const FACELET_BY_POSNORM = new Map();
for (let i = 0; i < 54; i++) {
  FACELET_BY_POSNORM.set(vkey(FACELET_POS[i]) + '|' + vkey(FACELET_NORM[i]), i);
}

// Facelet permutation induced by a rotation: perm[i] = j means the facelet
// at index i moves to index j.
function faceletPermForRotation(rot) {
  const perm = new Array(54);
  for (let i = 0; i < 54; i++) {
    const p2 = rotVec(rot, FACELET_POS[i]);
    const n2 = rotVec(rot, FACELET_NORM[i]);
    const j = FACELET_BY_POSNORM.get(vkey(p2) + '|' + vkey(n2));
    if (j === undefined) throw new Error('rotation does not permute facelets');
    perm[i] = j;
  }
  return perm;
}
function applyFaceletPerm(perm, str) {
  const out = new Array(54);
  for (let i = 0; i < 54; i++) out[perm[i]] = str[i];
  return out.join('');
}

// ---------------------------------------------------------------------------
// Cubie model. A state is { cp, co, ep, eo } with plain arrays.
// cp[i] = corner piece at position i, co[i] its twist; ep/eo likewise.
// ---------------------------------------------------------------------------
function identityCube() {
  return {
    cp: [0, 1, 2, 3, 4, 5, 6, 7],
    co: [0, 0, 0, 0, 0, 0, 0, 0],
    ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  };
}
function cloneCube(c) {
  return { cp: c.cp.slice(), co: c.co.slice(), ep: c.ep.slice(), eo: c.eo.slice() };
}
// Compose: result = a after b (apply b first, then a), the convention of the
// kit's Cube.multiply: cp[to] = a.cp[b.cp[to]].
function multiply(a, b) {
  const cp = new Array(8);
  const co = new Array(8);
  const ep = new Array(12);
  const eo = new Array(12);
  for (let to = 0; to < 8; to++) {
    const from = b.cp[to];
    cp[to] = a.cp[from];
    co[to] = (a.co[from] + b.co[to]) % 3;
  }
  for (let to = 0; to < 12; to++) {
    const from = b.ep[to];
    ep[to] = a.ep[from];
    eo[to] = (a.eo[from] + b.eo[to]) % 2;
  }
  return { cp, co, ep, eo };
}
function invertCube(c) {
  const cp = new Array(8);
  const co = new Array(8);
  const ep = new Array(12);
  const eo = new Array(12);
  for (let i = 0; i < 8; i++) {
    cp[c.cp[i]] = i;
    co[c.cp[i]] = (3 - c.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    ep[c.ep[i]] = i;
    eo[c.ep[i]] = c.eo[i];
  }
  return { cp, co, ep, eo };
}
function isSolved(c) {
  for (let i = 0; i < 8; i++) if (c.cp[i] !== i || c.co[i] !== 0) return false;
  for (let i = 0; i < 12; i++) if (c.ep[i] !== i || c.eo[i] !== 0) return false;
  return true;
}
function parseFacelets(str) {
  const s = str.trim();
  if (s.length !== 54) throw new Error('facelet string must have 54 letters');
  const cp = new Array(8);
  const co = new Array(8);
  const ep = new Array(12);
  const eo = new Array(12);
  for (let i = 0; i < 8; i++) {
    const cols = [s[CORNER_FACELET[i][0]], s[CORNER_FACELET[i][1]], s[CORNER_FACELET[i][2]]];
    const key = cols.slice().sort().join('');
    let piece = -1;
    for (let p = 0; p < 8; p++) {
      if (CORNER_COLOR[p].split('').sort().join('') === key) { piece = p; break; }
    }
    if (piece < 0) throw new Error('no corner piece matches facelets at position ' + i);
    cp[i] = piece;
    co[i] = cols.indexOf(CORNER_COLOR[piece][0]);
  }
  for (let i = 0; i < 12; i++) {
    const cols = [s[EDGE_FACELET[i][0]], s[EDGE_FACELET[i][1]]];
    const key = cols.slice().sort().join('');
    let piece = -1;
    for (let p = 0; p < 12; p++) {
      if (EDGE_COLOR[p].split('').sort().join('') === key) { piece = p; break; }
    }
    if (piece < 0) throw new Error('no edge piece matches facelets at position ' + i);
    ep[i] = piece;
    eo[i] = cols.indexOf(EDGE_COLOR[piece][0]);
  }
  return { cp, co, ep, eo };
}
function toFacelets(c) {
  const out = new Array(54);
  for (let i = 0; i < 6; i++) out[9 * i + 4] = FACES[i];
  for (let i = 0; i < 8; i++) {
    for (let n = 0; n < 3; n++) {
      out[CORNER_FACELET[i][(n + c.co[i]) % 3]] = CORNER_COLOR[c.cp[i]][n];
    }
  }
  for (let i = 0; i < 12; i++) {
    for (let n = 0; n < 2; n++) {
      out[EDGE_FACELET[i][(n + c.eo[i]) % 2]] = EDGE_COLOR[c.ep[i]][n];
    }
  }
  return out.join('');
}

// Face turns as cubie states, derived from the 3D geometry above. A turn
// rotates only the facelets of its layer (those with axis.position == +1);
// the rest of the cube is untouched.
const MOVE_CUBIE = [];
for (let f = 0; f < 6; f++) {
  const axis = NORMAL[f];
  const rot = turnRotation(axis);
  const perm = new Array(54);
  for (let i = 0; i < 54; i++) {
    if (vdot(axis, FACELET_POS[i]) !== 1) {
      perm[i] = i;
      continue;
    }
    const p2 = rotVec(rot, FACELET_POS[i]);
    const n2 = rotVec(rot, FACELET_NORM[i]);
    const j = FACELET_BY_POSNORM.get(vkey(p2) + '|' + vkey(n2));
    if (j === undefined) throw new Error('turn does not permute facelets');
    perm[i] = j;
  }
  MOVE_CUBIE.push(parseFacelets(applyFaceletPerm(perm, SOLVED_FACELETS)));
}
// Move index m = face*3 + power (0 quarter, 1 half, 2 counter-quarter).
function applyMove(c, m) {
  const f = (m / 3) | 0;
  const power = m % 3;
  let r = c;
  for (let k = 0; k <= power; k++) r = multiply(r, MOVE_CUBIE[f]);
  return r;
}
function applyMoveSeq(c, moves) {
  let r = c;
  for (const m of moves) r = applyMove(r, m);
  return r;
}
export function moveName(m) {
  return FACES[(m / 3) | 0] + ['', '2', "'"][m % 3];
}
export function moveNames(moves) {
  return moves.map(moveName).join(' ');
}
export function invertMove(m) {
  const p = m % 3;
  return (m / 3 | 0) * 3 + (p === 1 ? 1 : 2 - p);
}
export function invertMoveSeq(moves) {
  return moves.slice().reverse().map(invertMove);
}

// ---------------------------------------------------------------------------
// Coordinates. Ranking helpers first.
// ---------------------------------------------------------------------------
function permRank(a) {
  const n = a.length;
  let r = 0;
  for (let i = 0; i < n; i++) {
    let c = 0;
    for (let j = i + 1; j < n; j++) if (a[j] < a[i]) c++;
    r += c * FACT[n - 1 - i];
  }
  return r;
}
function permUnrank(rank, n) {
  const avail = [];
  for (let i = 0; i < n; i++) avail.push(i);
  const out = new Array(n);
  let r = rank;
  for (let i = 0; i < n; i++) {
    const f = FACT[n - 1 - i];
    const idx = (r / f) | 0;
    r -= idx * f;
    out[i] = avail.splice(idx, 1)[0];
  }
  return out;
}
// Colex combination rank: positions sorted ascending, rank = sum C(p[i], i+1).
function combRank(pos) {
  let r = 0;
  for (let i = 0; i < pos.length; i++) r += BINOM[pos[i]][i + 1];
  return r;
}
function combUnrank(rank, k, n) {
  const pos = new Array(k);
  let r = rank;
  for (let i = k; i >= 1; i--) {
    let p = i - 1;
    while (p + 1 <= n - 1 && BINOM[p + 1][i] <= r) p++;
    pos[i - 1] = p;
    r -= BINOM[p][i];
  }
  return pos;
}

// Twist: base-3 digits of co[0..6]; co[7] is forced by the sum mod 3 = 0.
export function twistGet(co) {
  let v = 0;
  for (let i = 0; i < 7; i++) v = v * 3 + co[i];
  return v;
}
function twistSet(v) {
  const c = identityCube();
  let s = 0;
  for (let i = 6; i >= 0; i--) {
    c.co[i] = v % 3;
    s += c.co[i];
    v = (v / 3) | 0;
  }
  c.co[7] = (3 - (s % 3)) % 3;
  return c;
}
// Flip: base-2 digits of eo[0..10]; eo[11] is forced by the even parity.
export function flipGet(eo) {
  let v = 0;
  for (let i = 0; i < 11; i++) v = v * 2 + eo[i];
  return v;
}
function flipSet(v) {
  const c = identityCube();
  let s = 0;
  for (let i = 10; i >= 0; i--) {
    c.eo[i] = v % 2;
    s += c.eo[i];
    v = v >> 1;
  }
  c.eo[11] = s % 2;
  return c;
}
// Slice (FRtoBR): positions of the four middle-slice edges (pieces 8..11)
// among the 12 positions, colex combination rank (495) x permutation rank (24).
export function sliceGet(ep) {
  const pos = [];
  const ord = [];
  for (let p = 0; p < 12; p++) {
    if (ep[p] >= 8) {
      pos.push(p);
      ord.push(ep[p] - 8);
    }
  }
  return combRank(pos) * 24 + permRank(ord);
}
function sliceSet(v) {
  const comb = (v / 24) | 0;
  const perm = v % 24;
  const pos = combUnrank(comb, 4, 12);
  const ord = permUnrank(perm, 4);
  const c = identityCube();
  const used = new Set(pos);
  for (let k = 0; k < 4; k++) c.ep[pos[k]] = 8 + ord[k];
  let rest = 0;
  for (let p = 0; p < 12; p++) if (!used.has(p)) c.ep[p] = rest++;
  return c;
}
// URFtoDLF: the six corners 0..5 among the 8 positions: C(8,6)=28 x 6!=720.
export function urftoDLFGet(cp) {
  const pos = [];
  const ord = [];
  for (let p = 0; p < 8; p++) {
    if (cp[p] < 6) {
      pos.push(p);
      ord.push(cp[p]);
    }
  }
  return combRank(pos) * 720 + permRank(ord);
}
function urftoDLFSet(v) {
  const comb = (v / 720) | 0;
  const perm = v % 720;
  const pos = combUnrank(comb, 6, 8);
  const ord = permUnrank(perm, 6);
  const c = identityCube();
  const used = new Set(pos);
  for (let k = 0; k < 6; k++) c.cp[pos[k]] = ord[k];
  let rest = 6;
  for (let p = 0; p < 8; p++) if (!used.has(p)) c.cp[p] = rest++;
  return c;
}
// URtoDF: the six edges 0..5 among the eight non-slice positions (valid in
// the phase-1 subgroup G1): C(8,6)=28 x 6!=720.
export function urtoDFGet(ep) {
  const pos = [];
  const ord = [];
  for (let p = 0; p < 8; p++) {
    if (ep[p] < 6) {
      pos.push(p);
      ord.push(ep[p]);
    }
  }
  return combRank(pos) * 720 + permRank(ord);
}
function urtoDFSet(v) {
  const comb = (v / 720) | 0;
  const perm = v % 720;
  const pos = combUnrank(comb, 6, 8);
  const ord = permUnrank(perm, 6);
  const c = identityCube();
  const used = new Set(pos);
  for (let k = 0; k < 6; k++) c.ep[pos[k]] = ord[k];
  let rest = 6;
  for (let p = 0; p < 8; p++) if (!used.has(p)) c.ep[p] = rest++;
  for (let p = 8; p < 12; p++) c.ep[p] = p;
  return c;
}
// Slice permutation: order of the four slice edges inside the slice (24).
export function slicePermGet(ep) {
  return permRank([ep[8] - 8, ep[9] - 8, ep[10] - 8, ep[11] - 8]);
}
function slicePermSet(v) {
  const ord = permUnrank(v, 4);
  const c = identityCube();
  for (let k = 0; k < 4; k++) c.ep[8 + k] = 8 + ord[k];
  return c;
}
// Corner permutation parity (0 even, 1 odd).
export function parityGet(cp) {
  let inv = 0;
  for (let i = 0; i < 8; i++) {
    for (let j = i + 1; j < 8; j++) if (cp[i] > cp[j]) inv++;
  }
  return inv % 2;
}
function paritySet(v) {
  const c = identityCube();
  if (v === 1) {
    c.cp[6] = 7;
    c.cp[7] = 6;
  }
  return c;
}

// ---------------------------------------------------------------------------
// Move tables. Built by set -> apply move -> get, so each table is a plain
// function of its coordinate by construction.
// ---------------------------------------------------------------------------
const OPP = [3, 4, 5, 0, 1, 2];
// Phase-2 moves (the subgroup G1 = <U,D,R2,L2,F2,B2>), as 18-move indices.
const G1 = [0, 1, 2, 9, 10, 11, 4, 13, 7, 16];
const G1_FACE = [0, 0, 0, 3, 3, 3, 1, 4, 2, 5];
const N_TWIST = 2187;
const N_FLIP = 2048;
const N_SLICE = 11880;
const N_URFtoDLF = 20160;
const N_URtoDF = 20160;
const N_SLICE_PERM = 24;

function buildMoveTable(size, setFn, getFn, moves) {
  const table = new Uint16Array(size * moves.length);
  for (let v = 0; v < size; v++) {
    const base = setFn(v);
    for (let k = 0; k < moves.length; k++) {
      const moved = applyMove(base, moves[k]);
      table[v * moves.length + k] = getFn(moved);
    }
  }
  return table;
}

function buildAllMoveTables() {
  const all18 = [];
  for (let m = 0; m < 18; m++) all18.push(m);
  const twistMove = buildMoveTable(N_TWIST, twistSet, (c) => twistGet(c.co), all18);
  const flipMove = buildMoveTable(N_FLIP, flipSet, (c) => flipGet(c.eo), all18);
  const sliceMove = buildMoveTable(N_SLICE, sliceSet, (c) => sliceGet(c.ep), all18);
  const urftoDLFMove = buildMoveTable(N_URFtoDLF, urftoDLFSet, (c) => urftoDLFGet(c.cp), G1);
  const urtoDFMove = buildMoveTable(N_URtoDF, urtoDFSet, (c) => urtoDFGet(c.ep), G1);
  const slicePermMove = buildMoveTable(N_SLICE_PERM, slicePermSet, (c) => slicePermGet(c.ep), G1);
  const parityMove = buildMoveTable(2, paritySet, (c) => parityGet(c.cp), G1);
  return { twistMove, flipMove, sliceMove, urftoDLFMove, urtoDFMove, slicePermMove, parityMove };
}

// ---------------------------------------------------------------------------
// Pruning tables: BFS distance in a projected coordinate space.
// Phase-1 tables are seeded from the whole goal set (every slice permutation
// inside the slice, twist/flip zero), so the value is the exact distance to
// the phase-1 goal set in the projection — an admissible heuristic.
// Phase-2 tables are seeded from the solved state only (the phase-2 goal is
// a single state). Unreached entries stay 255.
// ---------------------------------------------------------------------------
function buildPrune(moveA, sizeA, moveB, sizeB, goalA, goalB, nMoves) {
  const N = sizeA * sizeB;
  const table = new Uint8Array(N);
  table.fill(255);
  // moveA scaled by sizeB so the inner loop needs no multiply.
  const scaledA = new Uint32Array(sizeA * nMoves);
  for (let i = 0; i < sizeA * nMoves; i++) scaledA[i] = moveA[i] * sizeB;
  const queue = new Uint32Array(N);
  let head = 0;
  let tail = 0;
  for (const a of goalA) {
    const idx = a * sizeB + goalB;
    table[idx] = 0;
    queue[tail++] = idx;
  }
  let visited = tail;
  let depth = 0;
  const tab = table;
  const sA = scaledA;
  const mB = moveB;
  const q = queue;
  while (head < tail) {
    const levelEnd = tail;
    depth++;
    if (depth > 60) break;
    for (; head < levelEnd; head++) {
      const s = q[head];
      const a = (s / sizeB) | 0;
      const b = s - a * sizeB;
      const baseA = a * nMoves;
      const baseB = b * nMoves;
      for (let m = 0; m < nMoves; m++) {
        const ns = sA[baseA + m] + mB[baseB + m];
        if (tab[ns] === 255) {
          tab[ns] = depth;
          q[tail++] = ns;
          visited++;
        }
      }
    }
  }
  return { table, visited, depth };
}

// ---------------------------------------------------------------------------
// Whole-cube rotations. A rotation is given by the images of the basis
// vectors. Three vertical axes are used: U/D (identity), R/L and F/B.
// ---------------------------------------------------------------------------
const ROTATIONS = [
  { name: 'UD', rot: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
  // R -> U, U -> L, F stays F (rotation about the F axis).
  { name: 'RL', rot: [[0, 1, 0], [-1, 0, 0], [0, 0, 1]] },
  // F -> U, U -> B, R stays R (rotation about the R axis).
  { name: 'FB', rot: [[1, 0, 0], [0, 0, -1], [0, 1, 0]] },
];
// For each rotation: the facelet permutation, the face image map (face f
// moves to the face image[f]) and the face preimage map (used to translate
// a move back: a move on face g in the rotated frame is a move on face
// preimage[g] in the original frame).
const ROTATION_DATA = ROTATIONS.map(({ name, rot }) => {
  const perm = faceletPermForRotation(rot);
  // Face image: face f (normal n) moves to the face with normal rot(n).
  const image = new Array(6);
  for (let f = 0; f < 6; f++) {
    const n2 = rotVec(rot, NORMAL[f]);
    image[f] = NORMAL.findIndex((n) => n[0] === n2[0] && n[1] === n2[1] && n[2] === n2[2]);
  }
  const preimage = new Array(6);
  for (let f = 0; f < 6; f++) preimage[image[f]] = f;
  // Inverse slot permutation: inv[j] is the slot R maps to j.
  const inv = new Array(54);
  for (let i = 0; i < 54; i++) inv[perm[i]] = i;
  return { name, perm, inv, image, preimage };
});
// Rotate a cube by conjugating its state with the rotation: the state
// R.C.R^-1 is the same scramble with its faces relabelled by R. As a
// facelet string: S''[j] = rho(S[R^-1(j)]), where rho relabels each colour
// letter by the image face. (A plain physical rotation R.C is NOT what the
// variant trick needs: it moves the centres, which the cubie model fixes.)
export function rotateCube(cube, rotIdx) {
  const { inv, image } = ROTATION_DATA[rotIdx];
  const s = toFacelets(cube);
  const out = new Array(54);
  for (let j = 0; j < 54; j++) {
    const letter = s[inv[j]];
    out[j] = FACES[image[FACES.indexOf(letter)]];
  }
  return parseFacelets(out.join(''));
}
// Translate moves solved in a rotated frame back to the original frame.
export function unrotateMoves(moves, rotIdx) {
  const pre = ROTATION_DATA[rotIdx].preimage;
  return moves.map((m) => pre[(m / 3) | 0] * 3 + (m % 3));
}

// ---------------------------------------------------------------------------
// Two-phase solver.
// ---------------------------------------------------------------------------
const ABORT = Symbol('abort');

export function createSolver() {
  const mt = buildAllMoveTables();
  // Phase-1 pruning tables use the slice COMBINATION only (495 values:
  // which four positions hold the middle-slice edges, ignoring their
  // order). The full 11880-value slice coordinate adds almost nothing to
  // the heuristic — the twist/flip tables dominate the pruning — while
  // its BFS costs ~17 s; the combination tables build in under a second
  // and the search explores essentially the same number of nodes.
  const N_COMB = 495;
  const combMove = new Uint16Array(N_COMB * 18);
  for (let c = 0; c < N_COMB; c++) {
    for (let m = 0; m < 18; m++) {
      combMove[c * 18 + m] = (mt.sliceMove[c * 24 * 18 + m] / 24) | 0;
    }
  }
  const T1t = buildPrune(combMove, N_COMB, mt.twistMove, N_TWIST, [494], 0, 18);
  const T1f = buildPrune(combMove, N_COMB, mt.flipMove, N_FLIP, [494], 0, 18);
  // v2: a third phase-1 pruning table over (twist, flip) jointly — the
  // min2phase-style TwistFlip table. The first two tables bound twist and
  // flip separately; their max misses the interaction (a move that fixes
  // twist often breaks flip). The joint table's BFS distance is the exact
  // distance to (0,0) in the (twist, flip) projection, hence admissible,
  // and it prunes ~3x more phase-1 nodes than the two separate tables.
  // It costs one extra table lookup per phase-1 node and ~0.7 s of BFS
  // build time, and it makes most variant attempts exhaust their search
  // space instead of aborting at the attempt cap, so stage B's attempts
  // now usually PROVE optimality (or find the improvement) rather than
  // stopping mid-search.
  const T1tf = buildPrune(mt.twistMove, N_TWIST, mt.flipMove, N_FLIP, [0], 0, 18);
  const T2a = buildPrune(mt.slicePermMove, N_SLICE_PERM, mt.urftoDLFMove, N_URFtoDLF, [0], 0, 10);
  const T2b = buildPrune(mt.slicePermMove, N_SLICE_PERM, mt.urtoDFMove, N_URtoDF, [0], 0, 10);
  if (T1t.visited !== N_COMB * N_TWIST) throw new Error('twist pruning table incomplete');
  if (T1f.visited !== N_COMB * N_FLIP) throw new Error('flip pruning table incomplete');
  if (T1tf.visited !== N_TWIST * N_FLIP) throw new Error('twistflip pruning table incomplete');
  if (T2a.visited !== N_SLICE_PERM * N_URFtoDLF) throw new Error('corner pruning table incomplete');
  if (T2b.visited !== N_SLICE_PERM * N_URtoDF) throw new Error('edge pruning table incomplete');

  const t1t = T1t.table;
  const t1f = T1f.table;
  const t1tf = T1tf.table;
  const t2a = T2a.table;
  const t2b = T2b.table;
  const TW = mt.twistMove;
  const FL = mt.flipMove;
  const SL = combMove; // slice-combination move table (495 x 18)
  const UD = mt.urftoDLFMove;
  const UF = mt.urtoDFMove;
  const SP = mt.slicePermMove;
  const PM = mt.parityMove;

  // Node budget state, kept in plain closure variables (not an object) so
  // the per-node check stays cheap: the search is node-rate bound.
  let nodeCount = 0;
  let nodeLimit = 0;

  let curCube = null; // the (variant) cube being solved

  // Scratch cubie states for allocation-free replay of a phase-1 path.
  const scratch = identityCube();
  const tmp = identityCube();
  function copyInto(dst, src) {
    for (let i = 0; i < 8; i++) {
      dst.cp[i] = src.cp[i];
      dst.co[i] = src.co[i];
    }
    for (let i = 0; i < 12; i++) {
      dst.ep[i] = src.ep[i];
      dst.eo[i] = src.eo[i];
    }
  }
  function applyMoveInPlace(c, m) {
    const f = (m / 3) | 0;
    const power = m % 3;
    for (let k = 0; k <= power; k++) {
      const mc = MOVE_CUBIE[f];
      for (let to = 0; to < 8; to++) {
        const from = mc.cp[to];
        tmp.cp[to] = c.cp[from];
        tmp.co[to] = (c.co[from] + mc.co[to]) % 3;
      }
      for (let to = 0; to < 12; to++) {
        const from = mc.ep[to];
        tmp.ep[to] = c.ep[from];
        tmp.eo[to] = (c.eo[from] + mc.eo[to]) % 2;
      }
      for (let i = 0; i < 8; i++) {
        c.cp[i] = tmp.cp[i];
        c.co[i] = tmp.co[i];
      }
      for (let i = 0; i < 12; i++) {
        c.ep[i] = tmp.ep[i];
        c.eo[i] = tmp.eo[i];
      }
    }
  }

  function tryPhase2(path1, maxTotal) {
    copyInto(scratch, curCube);
    for (const m of path1) applyMoveInPlace(scratch, m);
    const sp = slicePermGet(scratch.ep);
    const ud = urftoDLFGet(scratch.cp);
    const uf = urtoDFGet(scratch.ep);
    const par = parityGet(scratch.cp);
    const d2max = maxTotal - path1.length;
    const h2 = Math.max(t2a[sp * N_URFtoDLF + ud], t2b[sp * N_URtoDF + uf]);
    for (let d2 = h2; d2 <= d2max; d2++) {
      const path2 = [];
      const r = dfs2(sp, ud, uf, par, d2, -1, path2);
      if (r) return path1.concat(r);
    }
    return null;
  }

  function dfs2(sp, ud, uf, par, depth, lastFace, path2) {
    if (++nodeCount > nodeLimit) throw ABORT;
    if (sp === 0 && ud === 0 && uf === 0 && par === 0) return path2.slice();
    if (depth === 0) return null;
    const h = Math.max(t2a[sp * N_URFtoDLF + ud], t2b[sp * N_URtoDF + uf]);
    if (h > depth) return null;
    const sb = sp * 10;
    const ub = ud * 10;
    const fb = uf * 10;
    const pb = par * 10;
    if (depth === 1) {
      // Inline the last level: no recursive calls, just test each move.
      for (let g = 0; g < 10; g++) {
        const f = G1_FACE[g];
        if (f === lastFace) continue;
        if (f === OPP[lastFace] && f < lastFace) continue;
        if (SP[sb + g] === 0 && UD[ub + g] === 0 && UF[fb + g] === 0 && PM[pb + g] === 0) {
          path2.push(G1[g]);
          return path2.slice();
        }
      }
      return null;
    }
    for (let g = 0; g < 10; g++) {
      const f = G1_FACE[g];
      if (f === lastFace) continue;
      if (f === OPP[lastFace] && f < lastFace) continue;
      path2.push(G1[g]);
      const r = dfs2(SP[sb + g], UD[ub + g], UF[fb + g], PM[pb + g], depth - 1, f, path2);
      path2.pop();
      if (r) return r;
    }
    return null;
  }

  function dfs1(tw, fl, sl, depth, lastFace, path, maxTotal) {
    if (++nodeCount > nodeLimit) throw ABORT;
    if (tw === 0 && fl === 0 && sl === 494) {
      const sol = tryPhase2(path, maxTotal);
      if (sol) return sol;
    }
    if (depth === 0) return null;
    const h = Math.max(t1t[sl * N_TWIST + tw], t1f[sl * N_FLIP + fl], t1tf[tw * N_FLIP + fl]);
    if (h > depth) return null;
    const tb = tw * 18;
    const fb = fl * 18;
    const sb = sl * 18;
    if (depth === 1) {
      // Inline the last level: no recursive calls, just test each move.
      for (let m = 0; m < 18; m++) {
        const f = (m / 3) | 0;
        if (f === lastFace) continue;
        if (f === OPP[lastFace] && f < lastFace) continue;
        const tw2 = TW[tb + m];
        const fl2 = FL[fb + m];
        const sl2 = SL[sb + m];
        if (tw2 === 0 && fl2 === 0 && sl2 === 494) {
          path.push(m);
          const sol = tryPhase2(path, maxTotal);
          path.pop();
          if (sol) return sol;
        }
      }
      return null;
    }
    for (let m = 0; m < 18; m++) {
      const f = (m / 3) | 0;
      if (f === lastFace) continue;
      if (f === OPP[lastFace] && f < lastFace) continue;
      path.push(m);
      const r = dfs1(TW[tb + m], FL[fb + m], SL[sb + m], depth - 1, f, path, maxTotal);
      path.pop();
      if (r) return r;
    }
    return null;
  }

  // First solution with total length <= maxTotal, within the node budget.
  // Returns { moves, nodes } (moves null when nothing was found).
  function solveVariant(cube, nodeBudget, maxTotal) {
    nodeCount = 0;
    nodeLimit = nodeBudget;
    curCube = cube;
    const tw = twistGet(cube.co);
    const fl = flipGet(cube.eo);
    const sl = (sliceGet(cube.ep) / 24) | 0; // slice combination (0..494)
    const h1 = Math.max(t1t[sl * N_TWIST + tw], t1f[sl * N_FLIP + fl], t1tf[tw * N_FLIP + fl]);
    try {
      for (let d1 = h1; d1 <= 12; d1++) {
        const path = [];
        const r = dfs1(tw, fl, sl, d1, -1, path, maxTotal);
        if (r) return { moves: r, nodes: nodeCount };
      }
    } catch (e) {
      if (e !== ABORT) throw e;
    }
    return { moves: null, nodes: nodeCount };
  }

  return {
    solveVariant,
    // Tables, exposed for tests and diagnostics.
    tables: { T1t: t1t, T1f: t1f, T1tf: t1tf, T2a: t2a, T2b: t2b, ...mt },
    pruneDepths: { t1t: T1t.depth, t1f: T1f.depth, t2a: T2a.depth, t2b: T2b.depth },
  };
}

// Solve one cube in the original frame, trying all six variants and keeping
// the shortest solution. `budgets` is [2M, 2M, ...] per variant (index 0 is
// the plain UD orientation); `maxTotal` caps the total length.
export function solveWithVariants(solver, cube, budgets, maxTotal) {
  let best = null;
  let bestVariant = -1;
  let totalNodes = 0;
  for (let rot = 0; rot < 3; rot++) {
    for (let inv = 0; inv < 2; inv++) {
      const vi = rot * 2 + inv;
      let vcube = rotateCube(cube, rot);
      if (inv === 1) vcube = invertCube(vcube);
      const r = solver.solveVariant(vcube, budgets[vi], maxTotal);
      totalNodes += r.nodes;
      if (r.moves) {
        let moves = unrotateMoves(r.moves, rot);
        if (inv === 1) moves = invertMoveSeq(moves);
        if (!best || moves.length < best.length) {
          best = moves;
          bestVariant = vi;
        }
      }
    }
  }
  return { moves: best, variant: bestVariant, nodes: totalNodes };
}

export { parseFacelets, toFacelets, identityCube, cloneCube, multiply, invertCube, isSolved, applyMove, applyMoveSeq };
