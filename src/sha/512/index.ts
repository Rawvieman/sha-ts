import { INITIAL_H } from "./constants";
import { padContent } from "./pad";
import { messageSchedule } from "./schedule";
import { compress } from "./compression";

export const sha512 = (data: Buffer) => {
  const padded = padContent(data);
  const numberOfBlocks = padded.length / 128;
  const scheduled = [];
  for (let i = 0; i < numberOfBlocks; i++) {
    scheduled.push(messageSchedule(padded.subarray(i * 128, (i + 1) * 128)));
  }
  let hash = [...INITIAL_H];
  for (const w of scheduled) {
    hash = compress(hash, w);
  }
  return hash.map((h) => h.toString(16).padStart(16, "0")).join("");
};
