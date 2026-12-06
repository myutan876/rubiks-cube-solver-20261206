# Rubik's Cube solver — rubiks-cube-solver-01-run-20261206

A 3x3x3 solver for the make.fun bounty "Build the best Rubik's Cube solver,
6 December 2026" (program/v1, Node 22). One run answers all 10 instances of a
set, writing `/output/<id>/solution.txt` for each.

## How it works

Kociemba's two-phase algorithm — the kit's two-phase 1.0.0 (`cube.mjs`,
`twophase.mjs`, MIT, see `NOTICE`) — driven harder than the house baseline,
which stops at the first solution of at most 22 moves. This solver searches
each cube in **six variants** and keeps the shortest solution found:

- the **three distinct UD axes** (whole-cube rotations, `rot.mjs` — rotations
  about the UD axis itself leave the two-phase subgroup unchanged, so only
  three axes matter), and
- each axis on the **cube and its inverse** (`inv.mjs` — solving the inverse
  cube explores a different two-phase tree).

Each variant gets a fixed **node budget** (4,000,000 search nodes), never a
clock cutoff, so two executions write identical bytes. If no variant finds a
solution, it falls back to the baseline's first-solution search so every
instance is answered.

## Practice set (kit)

- Score **700,906** / 1,000,000 (solutions of 16–20 moves; per-instance points
  686,380–711,462 across the budgets tried, 4M nodes chosen for the wall).
- House baseline two-phase 1.0.0 on the same practice set: **585,405**.
- Runtime about 16 s for the whole set on this machine (60 s wall budget).

## Files

- `main.ts` — entry point (Node 22, erasable TypeScript only)
- `cube.mjs`, `twophase.mjs` — make.fun's two-phase 1.0.0, MIT (see `NOTICE`)
- `rot.mjs` — whole-cube rotations of a facelet string, derived from 3D coordinates
- `inv.mjs` — inverse cube state and inverse move strings
- `LICENSE` (MIT), `NOTICE` — upstream licences
