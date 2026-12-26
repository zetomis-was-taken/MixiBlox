export function unpackFrameBase64(encoded: string): Uint8Array {
  const packed = Buffer.from(encoded, "base64");
  const indices = new Uint8Array(packed.length * 2);
  for (let i = 0; i < packed.length; i++) {
    const byte = packed[i];
    indices[i * 2] = (byte >> 4) & 0x0f;
    indices[i * 2 + 1] = byte & 0x0f;
  }
  return indices;
}
