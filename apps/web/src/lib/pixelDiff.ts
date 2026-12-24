import {
  COLORS,
  GRID_HEIGHT,
  GRID_WIDTH,
  PIXEL_COUNT,
  RGBA_BUFFER_SIZE,
  type FrameBuffer,
} from "@mixiblox/lua-runtime";
import type { FrameDiffResult } from "../types/shader";

const MISMATCH_RGB = [255, 76, 60] as const;

export function computeFrameDiff(
  actual: FrameBuffer,
  expected: FrameBuffer,
): FrameDiffResult {
  const indices = new Uint8Array(PIXEL_COUNT);
  const rgba = new Uint8ClampedArray(RGBA_BUFFER_SIZE);
  let diffCount = 0;

  for (let i = 0; i < PIXEL_COUNT; i++) {
    const offset = i * 4;
    if (actual.indices[i] === expected.indices[i]) {
      indices[i] = COLORS.BLACK;
      rgba[offset] = Math.round(expected.rgba[offset] * 0.25);
      rgba[offset + 1] = Math.round(expected.rgba[offset + 1] * 0.25);
      rgba[offset + 2] = Math.round(expected.rgba[offset + 2] * 0.25);
      rgba[offset + 3] = 255;
    } else {
      diffCount++;
      indices[i] = COLORS.RED;
      rgba[offset] = MISMATCH_RGB[0];
      rgba[offset + 1] = MISMATCH_RGB[1];
      rgba[offset + 2] = MISMATCH_RGB[2];
      rgba[offset + 3] = 255;
    }
  }

  return {
    matchPercent: ((PIXEL_COUNT - diffCount) / PIXEL_COUNT) * 100,
    diffCount,
    diffFrame: {
      indices,
      rgba,
      width: GRID_WIDTH,
      height: GRID_HEIGHT,
    },
  };
}
