import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { messageSchedule } from "../../../src/sha/512/schedule";
import { padContent } from "../../../src/sha/512/pad";

// helper to get the first block of a message
const firstBlock = (msg: string) => {
  const padded = padContent(Buffer.from(msg, "utf8"));
  return padded.subarray(0, 128);
};

describe("sha512 messageSchedule", () => {
  it("always returns exactly 80 words", () => {
    const w = messageSchedule(firstBlock("abc"));
    assert.equal(w.length, 80);
  });

  it("first 16 words come directly from the block", () => {
    const block = firstBlock("abc");
    const w = messageSchedule(block);
    for (let i = 0; i < 16; i++) {
      assert.equal(
        w[i],
        block.readBigUInt64BE(i * 8),
        `w[${i}] should match block`,
      );
    }
  });

  it("w[0] is 0x6162638000000000 for abc (message + separator packed into 8 bytes)", () => {
    const w = messageSchedule(firstBlock("abc"));
    assert.equal(w[0], 0x6162638000000000n);
  });

  it("w[15] is 24 for abc (length field = 24 bits)", () => {
    const w = messageSchedule(firstBlock("abc"));
    assert.equal(w[15], 24n);
  });

  it("w[1] to w[14] are 0 for abc (padding zeros)", () => {
    const w = messageSchedule(firstBlock("abc"));
    for (let i = 1; i <= 14; i++) {
      assert.equal(w[i], 0n, `w[${i}] should be 0n`);
    }
  });

  it("w[16] equals w[0] for abc (since sigma of 0 is 0)", () => {
    // w[16] = sigma1(w[14]) + w[9] + sigma0(w[1]) + w[0]
    //       = sigma1(0n) + 0n + sigma0(0n) + w[0]
    //       = 0n + 0n + 0n + w[0]
    //       = w[0]
    const w = messageSchedule(firstBlock("abc"));
    assert.equal(w[16], w[0]);
  });

  it("all 80 words are valid 64-bit numbers", () => {
    const w = messageSchedule(firstBlock("abc"));
    const max = 0xffffffffffffffffn;
    for (let i = 0; i < 80; i++) {
      assert.ok(w[i] >= 0n, `w[${i}] should be >= 0n`);
      assert.ok(w[i] <= max, `w[${i}] should be <= max 64-bit value`);
    }
  });

  it("different messages produce different schedules", () => {
    const w1 = messageSchedule(firstBlock("abc"));
    const w2 = messageSchedule(firstBlock("abd"));
    assert.notEqual(w1[0], w2[0]);
  });

  it("two blocks for message longer than 112 bytes", () => {
    const padded = padContent(Buffer.from("a".repeat(112), "utf8"));
    assert.equal(padded.length, 256); // 2 blocks of 128 bytes
  });
});
