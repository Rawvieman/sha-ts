// rotate right
export const rotr = (x: number, n: number) => {
  return (x >>> n) | (x << (32 - n));
};

// shift right
const shr = (x: number, n: number): number => {
  return x >>> n;
};

// add
export const add = (a: number, b: number) => {
  return (a + b) >>> 0;
};

// read a 64-byte block from input as 16 x 32-bit little-endian words
export const readBlock = (input: Buffer, offset: number): Uint32Array => {
  const block = new Uint32Array(16);
  for (let i = 0; i < 16; i++) {
    block[i] = input.readUInt32LE(offset + i * 4);
  }
  return block;
};
