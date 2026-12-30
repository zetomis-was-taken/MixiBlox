import { useState } from "react";
import { AlertCircle, Check, Copy } from "lucide-react";
import {
  COLORS,
  COLOR_NAMES,
  PALETTE_HEX,
  PALETTE_RGB,
} from "@mixiblox/lua-runtime";
import { useClipboard } from "../../hooks/useClipboard";
import { cn } from "../../lib/cn";
import { SegmentedFilter } from "../ui";

type CopyMode = "constant" | "index" | "hex";

interface DocsPaletteGridProps {
  className?: string;
}

const COPY_MODE_OPTIONS = [
  { value: "constant", label: "Constant" },
  { value: "index", label: "Index" },
  { value: "hex", label: "Hex" },
] as const;

const PALETTE_RAMPS = [
  {
    name: "Grayscale",
    range: "0, 2..4, 1",
    indices: [
      COLORS.BLACK,
      COLORS.DARK_GRAY,
      COLORS.GRAY,
      COLORS.LIGHT_GRAY,
      COLORS.WHITE,
    ],
  },
  {
    name: "Warm / Fire",
    range: "5..8",
    indices: [COLORS.PURPLE, COLORS.RED, COLORS.ORANGE, COLORS.YELLOW],
  },
  {
    name: "Green / Foliage",
    range: "9..11",
    indices: [COLORS.DARK_TEAL, COLORS.GREEN, COLORS.LIME],
  },
  {
    name: "Blue / Water / Sky",
    range: "12..15",
    indices: [COLORS.DARK_BLUE, COLORS.BLUE, COLORS.SKY_BLUE, COLORS.CYAN],
  },
] as const;

export function DocsPaletteGrid({ className }: DocsPaletteGridProps) {
  const [copyMode, setCopyMode] = useState<CopyMode>("constant");
  const { copiedKey: copiedIndex, errorKey: failedIndex, copy } =
    useClipboard<number>({ resetMs: 1500 });

  const handleCopyColor = (index: number) => {
    const token =
      copyMode === "constant"
        ? COLOR_NAMES[index]
        : copyMode === "index"
          ? String(index)
          : PALETTE_HEX[index];

    void copy(token, index);
  };

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-vh-ink-secondary">
          Click any swatch or ramp stop to copy its{" "}
          <span className="font-mono font-semibold text-vh-ink">
            {copyMode}
          </span>
          .
        </p>
        <SegmentedFilter
          label="Copy mode"
          hideLabel
          options={COPY_MODE_OPTIONS}
          value={copyMode}
          onChange={setCopyMode}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {COLOR_NAMES.map((name) => {
          const index = COLORS[name];
          const hex = PALETTE_HEX[index];
          const [r, g, b] = PALETTE_RGB[index];
          const isCopied = copiedIndex === index;
          const isFailed = failedIndex === index;

          return (
            <button
              key={name}
              type="button"
              onClick={() => handleCopyColor(index)}
              aria-label={`Copy ${name} (${copyMode})`}
              className={cn(
                "group flex flex-col overflow-hidden rounded-none border text-left transition-colors duration-100 ease-vh cursor-pointer",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal",
                isCopied
                  ? "border-vh-teal bg-vh-teal-tint"
                  : isFailed
                    ? "border-vh-danger bg-vh-danger-tint"
                    : "border-vh-border bg-vh-canvas hover:border-vh-border-strong",
              )}
            >
              <div
                className="relative h-14 w-full border-b border-vh-border"
                style={{ backgroundColor: hex }}
              >
                {isCopied && (
                  <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 border border-vh-border-strong bg-vh-canvas px-1.5 py-0.5 font-hud text-[9px] font-bold uppercase tracking-[0.08em] text-vh-ink">
                    <Check className="h-2.5 w-2.5 text-vh-success" aria-hidden="true" />
                    Copied
                  </span>
                )}
                {isFailed && (
                  <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 border border-vh-danger bg-vh-canvas px-1.5 py-0.5 font-hud text-[9px] font-bold uppercase tracking-[0.08em] text-vh-danger">
                    <AlertCircle className="h-2.5 w-2.5" aria-hidden="true" />
                    Failed
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-0.5 p-2.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[11px] font-bold tabular-nums text-vh-teal-text">
                    {String(index).padStart(2, "0")}
                  </span>
                  {isCopied ? (
                    <Check
                      className="h-3 w-3 shrink-0 text-vh-success"
                      aria-hidden="true"
                    />
                  ) : isFailed ? (
                    <AlertCircle
                      className="h-3 w-3 shrink-0 text-vh-danger"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy
                      className="h-3 w-3 shrink-0 text-vh-ink-muted opacity-0 transition-opacity duration-100 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <span className="truncate font-hud text-xs font-bold uppercase tracking-[0.04em] text-vh-ink">
                  {name}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-vh-ink-secondary">
                  {hex}
                </span>
                <span className="font-mono text-[10px] tabular-nums text-vh-ink-muted">
                  {r}, {g}, {b}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="border-t border-vh-border pt-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h4 className="font-hud text-xs font-bold uppercase tracking-[0.08em] text-vh-ink-secondary">
            Canonical Ramps
          </h4>
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-vh-ink-muted">
            Dark → Light
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {PALETTE_RAMPS.map((ramp) => (
            <div
              key={ramp.name}
              className="grid grid-cols-1 gap-2 sm:grid-cols-[176px_minmax(0,1fr)] sm:items-center"
            >
              <div className="flex flex-col">
                <span className="font-sans text-xs font-bold text-vh-ink">
                  {ramp.name}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-vh-ink-muted">
                  {ramp.range}
                </span>
              </div>

              <div className="flex overflow-hidden border border-vh-border">
                {ramp.indices.map((index, idx) => {
                  const name = COLOR_NAMES[index];
                  const hex = PALETTE_HEX[index];
                  const isCopied = copiedIndex === index;
                  const isFailed = failedIndex === index;

                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleCopyColor(index)}
                      title={`${name} (${index}) · ${hex}`}
                      aria-label={`Copy ${name} from ${ramp.name} ramp`}
                      className={cn(
                        "flex min-w-0 flex-1 flex-col rounded-none transition-colors duration-100 ease-vh cursor-pointer",
                        "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-vh-teal",
                        idx > 0 && "border-l border-vh-border",
                      )}
                    >
                      <span
                        className="block h-7 w-full"
                        style={{ backgroundColor: hex }}
                      />
                      <span
                        className={cn(
                          "block w-full border-t border-vh-border py-1 text-center font-mono text-[10px] tabular-nums",
                          isCopied
                            ? "bg-vh-teal-tint font-bold text-vh-teal-text"
                            : isFailed
                              ? "bg-vh-danger-tint font-bold text-vh-danger"
                              : "bg-vh-surface text-vh-ink-secondary hover:bg-vh-surface-alt hover:text-vh-ink",
                        )}
                      >
                        {String(index).padStart(2, "0")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
