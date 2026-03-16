// padding data for sha 512 with block size of 128 bytes and length field of 16 bytes
export const padContent = (data: Buffer) => {
  const originalLength = data.length * 8; // in bits
  const currPosition = (data.length + 1) % 128;
  const padLength = (112 - currPosition + 128) % 128;
  const padded = Buffer.alloc(data.length + 1 + padLength + 16);
  data.copy(padded, 0);
  padded[data.length] = 0x80;
  padded.writeBigUInt64BE(0n, padded.length - 16);
  padded.writeBigUInt64BE(BigInt(originalLength), padded.length - 8);
  return padded;
};
