import { existsSync } from "node:fs";
import { sha256 } from "./src";
import { readFile } from "node:fs/promises";

const main = async () => {
  const path = process.argv[2];
  if (!existsSync(path)) {
    console.log("file doesnt exist");
    return;
  }
  const data = await readFile(path);
  const finalHash = sha256(Buffer.from(data));
  console.log("sha 256:", finalHash);
};

main();
