import { K } from "./constants";
import { add, rotr } from "./schedule";

const Sigma0 = (x: number): number => rotr(x, 2) ^ rotr(x, 13) ^ rotr(x, 22);
const Sigma1 = (x: number): number => rotr(x, 6) ^ rotr(x, 11) ^ rotr(x, 25);

const Ch = (e: number, f: number, g: number): number => {
  return ((e & f) ^ ((~e >>> 0) & g)) >>> 0;
};

const Maj = (a: number, b: number, c: number): number => {
  return (a & b) ^ (a & c) ^ (b & c);
};

export const compress = (hash: number[], w: Uint32Array): number[] => {
  // initialize working variables from current hash values
  let [a, b, c, d, e, f, g, h] = hash;

  // 64 rounds
  for (let i = 0; i < 64; i++) {
    const T1 = add(add(add(add(h, Sigma1(e)), Ch(e, f, g)), K[i]), w[i]);
    const T2 = add(Sigma0(a), Maj(a, b, c));

    h = g;
    g = f;
    f = e;
    e = add(d, T1);
    d = c;
    c = b;
    b = a;
    a = add(T1, T2);
  }

  // add working variables back to current hash values
  return [
    add(hash[0], a),
    add(hash[1], b),
    add(hash[2], c),
    add(hash[3], d),
    add(hash[4], e),
    add(hash[5], f),
    add(hash[6], g),
    add(hash[7], h),
  ];
};
