import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { padContent } from "../../../src/sha/512/pad";

describe("pad512", () => {
  it("output is always a multiple of 128 bytes", () => {
    const cases = [
      "abc",
      "a".repeat(21),
      "a".repeat(111),
      "a".repeat(112),
      "a".repeat(113),
      "a".repeat(200),
    ];
    for (const msg of cases) {
      const padded = padContent(Buffer.from(msg, "utf8"));
      assert.equal(
        padded.length % 128,
        0,
        `failed for message length ${msg.length}`,
      );
    }
  });

  it("starts with the original message bytes", () => {
    const padded = padContent(Buffer.from("abc", "utf8"));
    assert.equal(padded[0], 0x61); // a
    assert.equal(padded[1], 0x62); // b
    assert.equal(padded[2], 0x63); // c
  });

  it("separator byte 0x80 is placed right after the message", () => {
    const padded = padContent(Buffer.from("abc", "utf8"));
    assert.equal(padded[3], 0x80);
  });

  it("all padding bytes between separator and length field are zero", () => {
    const padded = padContent(Buffer.from("abc", "utf8"));
    // zeros are from byte 4 to byte 111
    for (let i = 4; i < padded.length - 16; i++) {
      assert.equal(padded[i], 0x00, `byte ${i} should be 0x00`);
    }
  });

  it("upper 8 bytes of length field are always zero", () => {
    const padded = padContent(Buffer.from("abc", "utf8"));
    const upper = padded.readBigUInt64BE(padded.length - 16);
    assert.equal(upper, 0n);
  });

  it("lower 8 bytes of length field contain original message length in bits", () => {
    const padded = padContent(Buffer.from("abc", "utf8"));
    const lower = padded.readBigUInt64BE(padded.length - 8);
    assert.equal(lower, 24n); // 3 bytes * 8 = 24 bits
  });

  it("single block for short message (abc)", () => {
    const padded = padContent(Buffer.from("abc", "utf8"));
    assert.equal(padded.length, 128); // 1 block
  });

  it("two blocks when message overflows past byte 112 (112 a's)", () => {
    const padded = padContent(Buffer.from("a".repeat(112), "utf8"));
    assert.equal(padded.length, 256); // 2 blocks
  });

  it("two blocks for exactly 112 byte message", () => {
    // 112 bytes + 0x80 already pushes past position 112, needs second block
    const padded = padContent(Buffer.from("a".repeat(112), "utf8"));
    assert.equal(padded.length, 256);
  });

  it("correct length field for 112 byte message (896 bits = 0x380)", () => {
    const padded = padContent(Buffer.from("a".repeat(112), "utf8"));
    const lower = padded.readBigUInt64BE(padded.length - 8);
    assert.equal(lower, 896n); // 112 * 8 = 896 bits
  });
});
