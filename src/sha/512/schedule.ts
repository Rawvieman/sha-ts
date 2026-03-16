import { mask } from "./constants";

export const rotr = (x: bigint, n: bigint): bigint =>
  ((x >> n) | (x << (64n - n))) & mask;
const shr = (x: bigint, n: bigint): bigint => x >> n;
export const add = (a: bigint, b: bigint): bigint => (a + b) & mask;

const sigma0 = (x: bigint): bigint => rotr(x, 1n) ^ rotr(x, 8n) ^ shr(x, 7n);
const sigma1 = (x: bigint): bigint => rotr(x, 19n) ^ rotr(x, 61n) ^ shr(x, 6n);

export const messageSchedule = (block: Buffer) => {
  const w = new BigUint64Array(80); // 80 words
  // W[0] to W[15] — directly from the block, 8 bytes at a time
  for (let i = 0; i < 16; i++) {
    w[i] = block.readBigUInt64BE(i * 8);
  }

  for (let i = 16; i < 80; i++) {
    w[i] = add(
      add(add(sigma1(w[i - 2]), w[i - 7]), sigma0(w[i - 15])),
      w[i - 16],
    );
  }

  return w;
};
