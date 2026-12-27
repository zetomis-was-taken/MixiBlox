import {
  COLOR_NAMES,
  GRID_HEIGHT,
  GRID_WIDTH,
  PALETTE_HEX,
  type FrameBuffer,
} from "@mixiblox/lua-runtime";
import type { CSSProperties } from "react";
import type {
  CanvasHoverPosition,
  InspectedPixelColor,
  PixelHoverInfo,
} from "../types/shader";

const TOOLTIP_OFFSET_PX = 12;

export function getPixelColorAt(
  frame: FrameBuffer,
  x: number,
  y: number,
): InspectedPixelColor {
  const rawIndex = frame.indices[y * frame.width + x] ?? 0;
  const index = rawIndex >= 0 && rawIndex < PALETTE_HEX.length ? rawIndex : 0;
  return {
    index,
    name: COLOR_NAMES[index],
    hex: PALETTE_HEX[index],
  };
}

export function getCanvasHoverPosition(
  clientX: number,
  clientY: number,
  rect: DOMRect,
): CanvasHoverPosition | null {
  if (rect.width <= 0 || rect.height <= 0) return null;

  const relX = clientX - rect.left;
  const relY = clientY - rect.top;
  if (relX < 0 || relY < 0 || relX >= rect.width || relY >= rect.height) {
    return null;
  }

  const x = Math.min(
    GRID_WIDTH - 1,
    Math.max(0, Math.floor((relX / rect.width) * GRID_WIDTH)),
  );
  const y = Math.min(
    GRID_HEIGHT - 1,
    Math.max(0, Math.floor((relY / rect.height) * GRID_HEIGHT)),
  );

  return {
    x,
    y,
    cursorX: relX,
    cursorY: relY,
    flipX: relX > rect.width * 0.5,
    flipY: relY > rect.height * 0.7,
  };
}

export function buildPixelHoverInfo(
  pos: CanvasHoverPosition,
  frame: FrameBuffer,
  compareFrame?: FrameBuffer | null,
): PixelHoverInfo {
  const color = getPixelColorAt(frame, pos.x, pos.y);
  if (!compareFrame) {
    return { ...pos, color };
  }

  const compareColor = getPixelColorAt(compareFrame, pos.x, pos.y);
  const isMismatch = color.index !== compareColor.index;

  return {
    ...pos,
    color,
    compareColor: isMismatch ? compareColor : undefined,
    isMismatch,
  };
}

export function getPixelHighlightStyle(
  pos: CanvasHoverPosition,
): CSSProperties {
  return {
    left: `calc(${(pos.x / GRID_WIDTH) * 100}% + 1px)`,
    top: `calc(${(pos.y / GRID_HEIGHT) * 100}% + 1px)`,
    width: `calc(${(1 / GRID_WIDTH) * 100}% - 1px)`,
    height: `calc(${(1 / GRID_HEIGHT) * 100}% - 1px)`,
    boxShadow:
      "inset 0 0 0 1px var(--vh-ink-surface), inset 0 0 0 2px var(--vh-ink-inverse)",
  };
}

export function getTooltipPositionStyle(
  pos: CanvasHoverPosition,
): CSSProperties {
  const left = pos.flipX
    ? pos.cursorX - TOOLTIP_OFFSET_PX
    : pos.cursorX + TOOLTIP_OFFSET_PX;
  const top = pos.flipY
    ? pos.cursorY - TOOLTIP_OFFSET_PX
    : pos.cursorY + TOOLTIP_OFFSET_PX;

  const translateX = pos.flipX ? "-100%" : "0";
  const translateY = pos.flipY ? "-100%" : "0";

  return {
    left: `${left}px`,
    top: `${top}px`,
    transform:
      pos.flipX || pos.flipY ? `translate(${translateX}, ${translateY})` : undefined,
  };
}
