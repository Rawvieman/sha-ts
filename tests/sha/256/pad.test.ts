import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { padContent } from "../../../src/sha/256/pad"; // export padContent from index.ts

describe("padContent", () => {
  it("output is always a multiple of 64 bytes", () => {
    const cases = [
      "abc",
      "a".repeat(21),
      "a".repeat(55),
      "a".repeat(56),
      "a".repeat(60),
      "a".repeat(128),
    ];
    for (const msg of cases) {
      const padded = padContent(Buffer.from(msg, "utf8"));
      assert.equal(
        padded.length % 64,
        0,
        `failed for message length ${msg.length}`,
      );
    }
  });

  it("starts with the original message bytes", () => {
    const msg = "abc";
    const padded = padContent(Buffer.from(msg, "utf8"));
    assert.equal(padded[0], 0x61); // a
    assert.equal(padded[1], 0x62); // b
    assert.equal(padded[2], 0x63); // c
  });

  it("separator byte 0x80 is placed right after the message", () => {
    const msg = "abc"; // 3 bytes
    const padded = padContent(Buffer.from(msg, "utf8"));
    assert.equal(padded[3], 0x80);
  });

  it("all padding bytes between separator and length field are zero", () => {
    const msg = "abc";
    const padded = padContent(Buffer.from(msg, "utf8"));
    // zeros are from byte 4 to byte 55
    for (let i = 4; i < padded.length - 8; i++) {
      assert.equal(padded[i], 0x00, `byte ${i} should be 0x00`);
    }
  });

  it("length field contains original message length in bits", () => {
    const msg = "abc"; // 24 bits
    const padded = padContent(Buffer.from(msg, "utf8"));
    const lengthField = padded.readBigUInt64BE(padded.length - 8);
    assert.equal(lengthField, BigInt(24));
  });

  it("single block for short message (abc)", () => {
    const padded = padContent(Buffer.from("abc", "utf8"));
    assert.equal(padded.length, 64); // 1 block
  });

  it("two blocks when message overflows past byte 56 (60 a's)", () => {
    const padded = padContent(Buffer.from("a".repeat(60), "utf8"));
    assert.equal(padded.length, 128); // 2 blocks
  });

  it("two blocks for exactly 56 byte message", () => {
    // 56 bytes + 0x80 already pushes past position 56, needs second block
    const padded = padContent(Buffer.from("a".repeat(56), "utf8"));
    assert.equal(padded.length, 128); // 2 blocks
  });

  it("correct hex output for abc", () => {
    const padded = padContent(Buffer.from("abc", "utf8"));
    const expected =
      "61626380" + // abc + separator
      "00".repeat(52) + // 52 zero bytes
      "0000000000000018"; // length = 24 bits
    assert.equal(padded.toString("hex"), expected);
  });

  it("correct length field for 60 byte message (480 bits = 0x1e0)", () => {
    const padded = padContent(Buffer.from("a".repeat(60), "utf8"));
    const lengthField = padded.readBigUInt64BE(padded.length - 8);
    assert.equal(lengthField, BigInt(480));
  });
});
