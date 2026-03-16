import { existsSync } from "node:fs";
import { sha256, sha512 } from "./src";
import { readFile } from "node:fs/promises";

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
};

main();
