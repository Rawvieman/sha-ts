import { compress } from "./compression";
import { IV } from "./constants";
import { readBlock } from "./helpers";

export const blake2s = (input: Buffer, outputLen: number = 32) => {
  const blockSize = 64; // 512 bits

  // initialize hash state from IV
  // XOR h[0] with parameter block: 0x01010000 ^ outputLen
  // this encodes the output length and hash type into the initial state
  const h = new Uint32Array(IV);
  h[0] ^= 0x01010000 ^ outputLen;

  let bytesProcessed = 0;

  // process all full blocks except the last
  let offset = 0;
  while (offset < input.length - blockSize) {
    const block = readBlock(input, offset);
    bytesProcessed += blockSize;
    compress(h, block, bytesProcessed, false);
    offset += blockSize;
  }

  // process the last block (may be partial — zero filled)
  const lastBlock = new Uint32Array(16);
  const remaining = input.slice(offset);
  const lastBlockBytes = Buffer.alloc(blockSize); // zero filled
  remaining.copy(lastBlockBytes, 0);

  // read last block as 16 x 32-bit words
  for (let i = 0; i < 16; i++) {
    lastBlock[i] = lastBlockBytes.readUInt32LE(i * 4);
  }

  bytesProcessed += remaining.length;
  compress(h, lastBlock, bytesProcessed, true); // isLastBlock = true

  // output: first outputLen bytes of hash state
  const out = Buffer.alloc(outputLen);
  for (let i = 0; i < Math.ceil(outputLen / 4); i++) {
    out.writeUInt32LE(h[i], i * 4);
  }

  return out.subarray(0, outputLen).toString("hex");
};
