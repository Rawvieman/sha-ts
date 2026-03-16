import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { padContent, messageSchedule, sigma0, sigma1 } from "../../../src";

// helper to get the first block of a message
const firstBlock = (msg: string) => {
  const padded = padContent(Buffer.from(msg, "utf8"));
  return padded.subarray(0, 64);
};

describe("sigma0", () => {
  it("returns 0 for input 0", () => {
    assert.equal(sigma0(0), 0);
  });

  it("result is always a 32-bit number", () => {
    assert.ok(sigma0(0xffffffff) <= 0xffffffff);
    assert.ok(sigma0(0xffffffff) >= 0);
  });

  it("same input always gives same output", () => {
    assert.equal(sigma0(0x61626380), sigma0(0x61626380));
  });
});

describe("sigma1", () => {
  it("returns 0 for input 0", () => {
    assert.equal(sigma1(0), 0);
  });

  it("result is always a 32-bit number", () => {
    assert.ok(sigma1(0xffffffff) <= 0xffffffff);
    assert.ok(sigma1(0xffffffff) >= 0);
  });

  it("same input always gives same output", () => {
    assert.equal(sigma1(0x61626380), sigma1(0x61626380));
  });
});

describe("messageSchedule", () => {
  it("always returns exactly 64 words", () => {
    const w = messageSchedule(firstBlock("abc"));
    assert.equal(w.length, 64);
  });

  it("first 16 words come directly from the block", () => {
    const block = firstBlock("abc");
    const w = messageSchedule(block);
    for (let i = 0; i < 16; i++) {
      assert.equal(
        w[i],
        block.readUInt32BE(i * 4),
        `w[${i}] should match block`,
      );
    }
  });

  it("w[0] is 0x61626380 for abc (message + separator packed into one word)", () => {
    const w = messageSchedule(firstBlock("abc"));
    assert.equal(w[0], 0x61626380);
  });

  it("w[15] is 24 for abc (length field = 24 bits)", () => {
    const w = messageSchedule(firstBlock("abc"));
    assert.equal(w[15], 24);
  });

  it("w[1] to w[14] are 0 for abc (padding zeros)", () => {
    const w = messageSchedule(firstBlock("abc"));
    for (let i = 1; i <= 14; i++) {
      assert.equal(w[i], 0, `w[${i}] should be 0`);
    }
  });

  it("w[16] equals w[0] for abc (since sigma of 0 is 0)", () => {
    // w[16] = sigma1(w[14]) + w[9] + sigma0(w[1]) + w[0]
    //       = sigma1(0) + 0 + sigma0(0) + w[0]
    //       = 0 + 0 + 0 + w[0]
    //       = w[0]
    const w = messageSchedule(firstBlock("abc"));
    assert.equal(w[16], w[0]);
  });

  it("all 64 words are valid 32-bit numbers", () => {
    const w = messageSchedule(firstBlock("abc"));
    for (let i = 0; i < 64; i++) {
      assert.ok(w[i] >= 0, `w[${i}] should be >= 0`);
      assert.ok(w[i] <= 0xffffffff, `w[${i}] should be <= 0xffffffff`);
    }
  });

  it("known output for abc matches expected schedule", () => {
    const w = messageSchedule(firstBlock("abc"));
    // these are the known correct values for the abc message schedule
    assert.equal(w[0], 1633837952);
    assert.equal(w[15], 24);
    assert.equal(w[16], 1633837952);
    assert.equal(w[17], 983040);
    assert.equal(w[18], 2108187653);
    assert.equal(w[63], 313650667);
  });

  it("different messages produce different schedules", () => {
    const w1 = messageSchedule(firstBlock("abc"));
    const w2 = messageSchedule(firstBlock("abd"));
    assert.notEqual(w1[0], w2[0]);
  });
});
