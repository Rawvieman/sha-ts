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

export const sigma0 = (x: number): number =>
  rotr(x, 7) ^ rotr(x, 18) ^ shr(x, 3);
export const sigma1 = (x: number): number =>
  rotr(x, 17) ^ rotr(x, 19) ^ shr(x, 10);

export const messageSchedule = (block: Buffer): Uint32Array => {
  const w = new Uint32Array(64);

  // W[0] to W[15] — directly from the block, 4 bytes at a time
  for (let i = 0; i < 16; i++) {
    w[i] = block.readUInt32BE(i * 4);
  }

  // W[16] to W[63] — derived from previous words
  for (let i = 16; i < 64; i++) {
    w[i] = add(
      add(add(sigma1(w[i - 2]), w[i - 7]), sigma0(w[i - 15])),
      w[i - 16],
    );
  }

  return w;
};
