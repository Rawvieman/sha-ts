import { mask } from "./constants";

export const rotr = (x: bigint, n: bigint): bigint =>
  ((x >> n) | (x << (64n - n))) & mask;
const shr = (x: bigint, n: bigint): bigint => x >> n;
export const add = (a: bigint, b: bigint): bigint => (a + b) & mask;

export const readBlock = (input: Buffer, offset: number): BigUint64Array => {
  const block = new BigUint64Array(16);
  for (let i = 0; i < 16; i++) {
    block[i] = input.readBigUInt64LE(offset + i * 8);
  }
  return block;
};
