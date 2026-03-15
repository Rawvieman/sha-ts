import { existsSync } from "node:fs";
import { sha256 } from "./src";
import { readFile } from "node:fs/promises";

const main = async () => {
  const path = process.argv[2];
  if (!existsSync(path)) {
    console.log("file doesnt exist");
    return;
  }
  const finalHash = sha256(await readFile(path));
  console.log("sha 256:", finalHash);
};

main();
