import { compress } from "./compression";
import { IV } from "./constants";
import { readBlock } from "./helpers";

export const blake2b = (input: Buffer, outputLen: number = 64) => {
  const blockSize = 128; // 1024 bits

  // initialize hash state from IV
  // XOR h[0] with parameter block: 0x0101000000000000 ^ outputLen
  const h = new BigUint64Array(IV);
  h[0] ^= 0x0000000001010000n ^ BigInt(outputLen);

  let bytesProcessed = 0n;
  let offset = 0;

  // process all full blocks except the last
  while (offset < input.length - blockSize) {
    const block = readBlock(input, offset);
    bytesProcessed += BigInt(blockSize);
    compress(h, block, bytesProcessed, false);
    offset += blockSize;
  }

  // process the last block (zero filled if partial)
  const lastBlockBytes = Buffer.alloc(blockSize);
  const remaining = input.slice(offset);
  remaining.copy(lastBlockBytes, 0);

  const lastBlock = new BigUint64Array(16);
  for (let i = 0; i < 16; i++) {
    lastBlock[i] = lastBlockBytes.readBigUInt64LE(i * 8);
  }

  bytesProcessed += BigInt(remaining.length);
  compress(h, lastBlock, bytesProcessed, true);

  // output: first outputLen bytes of hash state
  const out = Buffer.alloc(outputLen);
  for (let i = 0; i < Math.ceil(outputLen / 8); i++) {
    out.writeBigUInt64LE(h[i], i * 8);
  }

  return out.subarray(0, outputLen).toString("hex");
};
