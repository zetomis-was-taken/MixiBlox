import { Button as BaseButton } from "@base-ui/react/button";
import { useState } from "react";
import { COLOR_NAMES, PALETTE_HEX } from "@mixiblox/lua-runtime";
import { cn } from "../../lib/cn";
import {
  LUA_CONSTANT_DOCS,
  LUA_HELPER_DOCS,
} from "../../lib/luaWorkerProtocol";
import type { ShaderReferenceBarProps } from "../../types/shader";
import { Button } from "../ui";

export function ShaderReferenceBar({
  onInsert,
  className,
}: ShaderReferenceBarProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-none border border-vh-border bg-vh-surface p-3",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
          SWEETIE 16 PALETTE
        </span>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setExpanded((prev) => !prev)}
          className="min-h-6 px-2 text-[10px]"
        >
          {expanded ? "HIDE API" : "SHOW API"}
        </Button>
      </div>

      <div className="grid grid-cols-8 gap-1 sm:grid-cols-16">
        {COLOR_NAMES.map((name, index) => {
          const hex = PALETTE_HEX[index];
          return (
            <BaseButton
              key={name}
              type="button"
              disabled={!onInsert}
              title={`${index}: ${name} (${hex})`}
              onClick={() => onInsert?.(name)}
              className={cn(
                "flex flex-col items-center rounded-none border border-vh-border-strong p-0.5 text-center transition-colors",
                onInsert
                  ? "cursor-pointer hover:border-vh-teal"
                  : "cursor-default",
              )}
            >
              <span
                className="block h-5 w-full"
                style={{ backgroundColor: hex }}
              />
              <span className="font-mono text-[9px] leading-tight tabular-nums text-vh-ink-secondary">
                {index}
              </span>
            </BaseButton>
          );
        })}
      </div>

      {expanded && (
        <div className="grid gap-2 border-t border-vh-border pt-2 sm:grid-cols-2">
          <div>
            <div className="mb-1 font-hud text-[10px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
              HELPERS
            </div>
            <div className="flex flex-wrap gap-1">
              {LUA_HELPER_DOCS.map((doc) => (
                <BaseButton
                  key={doc.name}
                  type="button"
                  disabled={!onInsert}
                  title={`${doc.signature} — ${doc.description}`}
                  onClick={() => onInsert?.(doc.signature)}
                  className={cn(
                    "rounded-none border border-vh-border bg-vh-canvas px-1.5 py-0.5 font-mono text-[11px] text-vh-ink",
                    onInsert
                      ? "cursor-pointer hover:border-vh-teal hover:bg-vh-teal-tint"
                      : "cursor-default",
                  )}
                >
                  {doc.signature}
                </BaseButton>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1 font-hud text-[10px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
              CONSTANTS & MATH
            </div>
            <div className="flex flex-wrap gap-1">
              {LUA_CONSTANT_DOCS.map((doc) => (
                <BaseButton
                  key={doc.name}
                  type="button"
                  disabled={!onInsert}
                  title={`${doc.signature} — ${doc.description}`}
                  onClick={() => onInsert?.(doc.name)}
                  className={cn(
                    "rounded-none border border-vh-border bg-vh-canvas px-1.5 py-0.5 font-mono text-[11px] text-vh-ink",
                    onInsert
                      ? "cursor-pointer hover:border-vh-teal hover:bg-vh-teal-tint"
                      : "cursor-default",
                  )}
                >
                  {doc.name}
                </BaseButton>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
