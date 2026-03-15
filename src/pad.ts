export const padContent = (data: Buffer) => {
  // last 8 bytes are reserved for the length
  const originalLength = data.length * 8; // in bits
  const currPosition = (data.length + 1) % 64;
  const padLength = (56 - currPosition + 64) % 64;
  const padded = Buffer.alloc(data.length + 1 + padLength + 8);
  data.copy(padded, 0);
  // append the seperator (1)
  padded[data.length] = 0x80;
  padded.writeBigUInt64BE(BigInt(originalLength), padded.length - 8);
  return padded;
};
