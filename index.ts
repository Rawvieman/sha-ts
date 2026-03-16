import { existsSync } from "node:fs";
import { sha256, sha512 } from "./src";
import { readFile } from "node:fs/promises";
import { blake2s } from "./src/blake/2s";
import { blake2b } from "./src/blake/2b";

const main = async () => {
  const path = process.argv[2];
  if (!existsSync(path)) {
    console.log("file doesnt exist");
    return;
  }
  const data = await readFile(path);
  const sha256Hash = sha256(data);
  console.log("sha 256:", sha256Hash);
  const sha512Hash = sha512(data);
  console.log("sha 512:", sha512Hash);
  const blake2sHash = blake2s(data);
  console.log("blake2s:", blake2sHash);
  const blake2bHash = blake2b(data);
  console.log("blake2b:", blake2bHash);
};

main();
