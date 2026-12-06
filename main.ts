// Rubik's Cube solver for rubiks-cube-solver-01-run-20261206 (make.fun, program/v1).
//
// Approach: Kociemba's two-phase algorithm (the kit's two-phase 1.0.0, cube.mjs /
// twophase.mjs, MIT -- see NOTICE), driven harder than the house baseline: instead of
// the first solution of at most 22 moves, each cube is searched in six variants --
// the three distinct UD axes (whole-cube rotations, rot.mjs) times the cube and its
// inverse (inv.mjs) -- each with a fixed node budget, keeping the shortest solution
// found. Node budgets, never the clock, bound the work, so two executions write the
// same bytes. If no variant finds a solution, it falls back to the baseline's
// first-solution search so every instance is still answered.
//
//   node main.ts            (MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR override /input, /output)

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { ROTATIONS, applyRot, unmapMoves } from './rot.mjs';
import { inverseCube, inverseMoves } from './inv.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Search nodes spent per variant (6 variants per cube: 3 axes x {cube, inverse}). */
const NODES_PER_VARIANT = 4_000_000;
const MAX_LENGTH = 22;

function solveBest(facelets) {
  let bestLen = Infinity;
  let best = null;
  const consider = (state, unmap) => {
    const cube = Cube.fromFacelets(state);
    if (cube === null) return;
    const { moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_VARIANT, first: false });
    if (moves !== null && moves.length < bestLen) {
      bestLen = moves.length;
      best = unmap(moves.map(moveName).join(' '));
    }
  };
  for (const rot of ROTATIONS) {
    const rotated = applyRot(facelets, rot);
    consider(rotated, (t) => unmapMoves(t, rot));
    const inv = inverseCube(Cube.fromFacelets(rotated));
    consider(inv.toFacelets(), (t) => unmapMoves(inverseMoves(t), rot));
  }
  if (best === null) {
    // Fallback: the baseline's first solution, so the instance is answered either way.
    const cube = Cube.fromFacelets(facelets);
    const { moves } = solve(cube, { maxLength: MAX_LENGTH, first: true });
    best = (moves ?? []).map(moveName).join(' ');
  }
  return best;
}

initTables();
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const solution = solveBest(facelets);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), solution + '\n');
}
