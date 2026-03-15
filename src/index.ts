import { compress } from "./compression";
import { INITIAL_H } from "./constants";
import { padContent } from "./pad";
import { messageSchedule } from "./schedule";

export * from "./pad";
export * from "./schedule";
export * from "./compression";

export const sha256 = (data: Buffer) => {
  const padded = padContent(data);
  const numberOfBlocks = padded.length / 64;
  const scheduled = [];
  for (let i = 0; i < numberOfBlocks; i++) {
    scheduled.push(messageSchedule(padded.subarray(i * 64, (i + 1) * 64)));
  }
  let hash = [...INITIAL_H]; // start with constants, updated after each block
  for (const w of scheduled) {
    hash = compress(hash, w);
  }
  // concatenate H0-H7 as hex string — the final 256-bit hash
  return hash.map((h) => h.toString(16).padStart(8, "0")).join("");
};
