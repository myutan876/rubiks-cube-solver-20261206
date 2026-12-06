// The inverse of a cube state (as a permutation of cubies), and the inverse of a move string.
// Solving the inverse cube with a two-phase search explores a different tree, so it is
// another source of shorter solutions: invert the solution found and it solves the original.

import { Cube } from './cube.mjs';

export function inverseCube(c) {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) {
    const j = c.cp[i];
    inv.cp[j] = i;
    inv.co[j] = (3 - c.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    const j = c.ep[i];
    inv.ep[j] = i;
    inv.eo[j] = (2 - c.eo[i]) % 2;
  }
  return inv;
}

// Inverse of a move string: reverse the order, invert each move (quarter <-> counter-quarter, half stays).
export function inverseMoves(text) {
  const toks = text.split(/\s+/).filter(Boolean);
  return toks
    .reverse()
    .map((t) => {
      const f = t[0];
      const s = t.slice(1);
      return f + (s === '' ? "'" : s === "'" ? '' : '2');
    })
    .join(' ');
}
