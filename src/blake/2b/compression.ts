import { IV, SIGMA } from "./constants";
import { add, rotr } from "./helpers";

const G = (
  v: BigUint64Array,
  a: number,
  b: number,
  c: number,
  d: number,
  m0: bigint,
  m1: bigint,
): void => {
  v[a] = add(add(v[a], v[b]), m0);
  v[d] = rotr(v[d] ^ v[a], 32n);
  v[c] = add(v[c], v[d]);
  v[b] = rotr(v[b] ^ v[c], 24n);
  v[a] = add(add(v[a], v[b]), m1);
  v[d] = rotr(v[d] ^ v[a], 16n);
  v[c] = add(v[c], v[d]);
  v[b] = rotr(v[b] ^ v[c], 63n);
};

export const compress = (
  h: BigUint64Array, // current hash state (8 words)
  m: BigUint64Array, // message block (16 words)
  counter: bigint, // bytes processed so far (bigint — messages can be large)
  isLastBlock: boolean, // is this the final block?
): void => {
  const v = new BigUint64Array(16);

  // first 8 words from current hash state
  v[0] = h[0];
  v[1] = h[1];
  v[2] = h[2];
  v[3] = h[3];
  v[4] = h[4];
  v[5] = h[5];
  v[6] = h[6];
  v[7] = h[7];

  // last 8 words from IV mixed with counter and flags
  v[8] = IV[0];
  v[9] = IV[1];
  v[10] = IV[2];
  v[11] = IV[3];
  v[12] = IV[4] ^ (counter & 0xffffffffffffffffn); // lower 64 bits of counter
  v[13] = IV[5] ^ 0n; // upper 64 bits (0 for normal messages)
  v[14] = isLastBlock ? IV[6] ^ 0xffffffffffffffffn : IV[6]; // finalization flag
  v[15] = IV[7];

  // 12 rounds of mixing
  for (let i = 0; i < 12; i++) {
    const s = SIGMA[i];

    // column mixes
    G(v, 0, 4, 8, 12, m[s[0]], m[s[1]]);
    G(v, 1, 5, 9, 13, m[s[2]], m[s[3]]);
    G(v, 2, 6, 10, 14, m[s[4]], m[s[5]]);
    G(v, 3, 7, 11, 15, m[s[6]], m[s[7]]);

    // diagonal mixes
    G(v, 0, 5, 10, 15, m[s[8]], m[s[9]]);
    G(v, 1, 6, 11, 12, m[s[10]], m[s[11]]);
    G(v, 2, 7, 8, 13, m[s[12]], m[s[13]]);
    G(v, 3, 4, 9, 14, m[s[14]], m[s[15]]);
  }

  // update hash state
  for (let i = 0; i < 8; i++) {
    h[i] ^= v[i] ^ v[i + 8];
  }
};
