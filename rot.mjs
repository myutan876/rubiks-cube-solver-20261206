// Whole-cube rotations of a 54-letter facelet string (Kociemba order, U R F D L B).
// A rotation is a 3x3 integer matrix; the permutation of facelet positions and the
// face relabelling are derived from 3D coordinates, so no hand-written table is needed.
// applyRot returns the rotated cube relabelled so its centres match again (a valid
// cube state); unmapMoves maps a move string written in the rotated labelling back
// to the original labelling (same power: a proper rotation preserves clockwise sense).

export const FACES = 'URFDLB';

// face: [normal, up, right] -- up is the direction of decreasing row, right of increasing column,
// both as seen from outside the face.
const GEO = {
  U: [[0, 1, 0], [0, 0, -1], [1, 0, 0]],
  R: [[1, 0, 0], [0, 1, 0], [0, 0, -1]],
  F: [[0, 0, 1], [0, 1, 0], [1, 0, 0]],
  D: [[0, -1, 0], [0, 0, 1], [1, 0, 0]],
  L: [[-1, 0, 0], [0, 1, 0], [0, 0, 1]],
  B: [[0, 0, -1], [0, 1, 0], [-1, 0, 0]],
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mul = (M, v) => [
  M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2],
  M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2],
  M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2],
];
const posOf = (f, i, j) => FACES.indexOf(f) * 9 + i * 3 + j;

// Build the rotation: perm[old position] = new position, faceMap[new face] = old face.
export function rotation(M) {
  const perm = new Array(54);
  for (const f of FACES) {
    const [n, u, r] = GEO[f];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const p = [
          n[0] + u[0] * (1 - i) + r[0] * (j - 1),
          n[1] + u[1] * (1 - i) + r[1] * (j - 1),
          n[2] + u[2] * (1 - i) + r[2] * (j - 1),
        ];
        const pp = mul(M, p);
        const nn = mul(M, n);
        const f2 = FACES.split('').find((g) => dot(GEO[g][0], nn) === 1);
        const [n2, u2, r2] = GEO[f2];
        const o = [pp[0] - n2[0], pp[1] - n2[1], pp[2] - n2[2]];
        const i2 = 1 - dot(o, u2);
        const j2 = 1 + dot(o, r2);
        perm[posOf(f, i, j)] = posOf(f2, i2, j2);
      }
    }
  }
  const faceMap = {};
  for (const f2 of FACES) {
    const n2 = GEO[f2][0];
    faceMap[f2] = FACES.split('').find((g) => {
      const m = mul(M, GEO[g][0]);
      return m[0] === n2[0] && m[1] === n2[1] && m[2] === n2[2];
    });
  }
  return { perm, faceMap };
}

export function applyRot(s, rot) {
  // Relabel colours so centres match again: sigma[old face] = new face its stickers moved to.
  const sigma = {};
  for (const f2 of FACES) sigma[rot.faceMap[f2]] = f2;
  const out = new Array(54);
  for (let k = 0; k < 54; k++) out[rot.perm[k]] = sigma[s[k]];
  return out.join('');
}

// Map a move string in the rotated labelling back to the original labelling.
export function unmapMoves(text, rot) {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) => rot.faceMap[tok[0]] + tok.slice(1))
    .join(' ');
}

// The three distinct UD axes: identity (U/D), +90 about x (U/D <- B/F), +90 about z (U/D <- R/L).
// Rotations about the UD axis itself leave the two-phase subgroup unchanged, so only these three matter.
export const ROTATIONS = [
  { name: 'id', M: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
  { name: 'x', M: [[1, 0, 0], [0, 0, -1], [0, 1, 0]] },
  { name: 'z', M: [[0, -1, 0], [1, 0, 0], [0, 0, 1]] },
].map((r) => ({ ...r, ...rotation(r.M) }));
