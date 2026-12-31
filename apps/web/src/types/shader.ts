import type { FrameBuffer, LuaRuntimeError } from "@mixiblox/lua-runtime";

export type ShaderRunnerStatus = "idle" | "loading" | "ready" | "error";

export interface LuaPrintEntry {
  id: number;
  message: string;
  timestamp: number;
}

export interface LuaRunnerState {
  status: ShaderRunnerStatus;
  frame: FrameBuffer | null;
  error: LuaRuntimeError | null;
  lastFrameMs: number | null;
  fps: number;
  t: number;
  isPlaying: boolean;
  prints: LuaPrintEntry[];
  codeBytes: number;
}

export type LuaWorkerRequest =
  | { type: "load"; requestId: number; code: string }
  | { type: "render"; requestId: number; t: number }
  | { type: "dispose" };

export type LuaWorkerResponse =
  | { type: "loaded"; requestId: number; durationMs: number }
  | {
      type: "frame";
      requestId: number;
      t: number;
      frame: FrameBuffer;
      durationMs: number;
    }
  | {
      type: "error";
      requestId: number;
      error: LuaRuntimeError;
      durationMs: number;
      phase: "load" | "render";
    }
  | { type: "print"; requestId: number; message: string; timestamp: number };

export interface ShaderTemplate {
  id: string;
  label: string;
  description: string;
  animated: boolean;
  code: string;
}

export interface LuaDocEntry {
  name: string;
  signature: string;
  description: string;
}

export interface FrameDiffResult {
  matchPercent: number;
  diffCount: number;
  diffFrame: FrameBuffer;
}

export interface UseLuaRunnerOptions {
  initialCode?: string;
  initialPlaying?: boolean;
  autoLoad?: boolean;
  staticOnly?: boolean;
  fixedTime?: number;
  loopDuration?: number;
}

export interface UseLuaRunnerResult {
  state: LuaRunnerState;
  load: (code: string) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  resetTime: () => void;
  setTime: (t: number) => void;
  clearPrints: () => void;
}

export interface LuaCodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  onInsertReady?: (insert: (text: string) => void) => void;
  className?: string;
  height?: string;
  label?: string;
  hideHeader?: boolean;
  onRunShortcut?: () => void;
}

export interface InspectedPixelColor {
  index: number;
  name: string;
  hex: string;
}

export interface CanvasHoverPosition {
  x: number;
  y: number;
  cursorX: number;
  cursorY: number;
  flipX: boolean;
  flipY: boolean;
}

export interface PixelHoverInfo extends CanvasHoverPosition {
  color: InspectedPixelColor;
  compareColor?: InspectedPixelColor;
  isMismatch?: boolean;
}

export type ShaderCanvasMode = "static" | "interactable";

export type ShaderGridOption = "off" | "16" | "8" | "4" | "2" | "1";

export interface ShaderCanvasProps {
  frame: FrameBuffer | null;
  mode?: ShaderCanvasMode;
  gridSize?: number | null;
  showRulers?: boolean;
  label?: string;
  bare?: boolean;
  showDownload?: boolean;
  downloadFilename?: string;
  emptyLabel?: string;
  inspectFrame?: FrameBuffer | null;
  compareFrame?: FrameBuffer | null;
  className?: string;
}

export interface PlaybackControlsProps {
  isPlaying: boolean;
  t: number;
  fps: number;
  lastFrameMs: number | null;
  isAnimated?: boolean;
  maxTime?: number;
  step?: number;
  embedded?: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  onSeek: (t: number) => void;
  className?: string;
}

export interface ShaderReferenceBarProps {
  onInsert?: (text: string) => void;
  className?: string;
}

export interface PrintConsoleProps {
  prints: readonly LuaPrintEntry[];
  onClear: () => void;
  emptyMessage?: string;
  clearLabel?: string;
  className?: string;
}
