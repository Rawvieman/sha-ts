import { K, mask } from "./constants";
import { add, rotr } from "./schedule";

const Sigma0 = (x: bigint): bigint =>
  rotr(x, 28n) ^ rotr(x, 34n) ^ rotr(x, 39n);
const Sigma1 = (x: bigint): bigint =>
  rotr(x, 14n) ^ rotr(x, 18n) ^ rotr(x, 41n);

const Ch = (e: bigint, f: bigint, g: bigint): bigint => {
  return ((e & f) ^ (~e & g)) & mask;
};

const Maj = (a: bigint, b: bigint, c: bigint): bigint => {
  return (a & b) ^ (a & c) ^ (b & c);
};

export const compress = (hash: bigint[], w: BigUint64Array): bigint[] => {
  // initialize working variables from current hash values
  let [a, b, c, d, e, f, g, h] = hash;

  // 64 rounds
  for (let i = 0; i < 80; i++) {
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
