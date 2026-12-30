import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Check, Code2, Copy, ExternalLink } from "lucide-react";
import { buttonClassName } from "../../lib/buttonStyles";
import { cn } from "../../lib/cn";
import { Badge, Button } from "../ui";
import { LuaCodeEditor } from "../shader";

interface DocsCodeBlockProps {
  code: string;
  title?: string;
  language?: string;
  openInSandbox?: boolean;
  sandboxTitle?: string;
  className?: string;
}

export function DocsCodeBlock({
  code,
  title,
  language = "lua",
  openInSandbox = false,
  sandboxTitle,
  className,
}: DocsCodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const normalizedLang = language.toLowerCase();
  const isLua = normalizedLang === "lua";
  const lineCount = code.split(/\r?\n/).length;
  const editorHeight = Math.min(420, Math.max(96, Math.ceil(lineCount * 20.5 + 28)));

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-none border border-vh-border bg-vh-canvas",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vh-border bg-vh-surface px-3 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Code2 className="h-3.5 w-3.5 shrink-0 text-vh-ink-muted" aria-hidden="true" />
          {title && (
            <span className="truncate font-sans text-xs font-bold text-vh-ink">
              {title}
            </span>
          )}
          <Badge variant="neutral">{language}</Badge>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {openInSandbox && isLua && (
            <Link
              to="/sandbox"
              state={{ luaCode: code, title: sandboxTitle ?? title }}
              className={buttonClassName({
                variant: "ghost",
                size: "sm",
                className: "min-h-7 px-2 text-[10px]",
              })}
            >
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
              Sandbox
            </Link>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={handleCopy}
            aria-label="Copy code"
            className="min-h-7 px-2 text-[10px]"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-vh-success" aria-hidden="true" />
                <span className="text-vh-success">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" />
                Copy
              </>
            )}
          </Button>
        </div>
      </div>

      {isLua ? (
        <LuaCodeEditor
          value={code}
          readOnly
          label="Lua 5.4"
          height={`${editorHeight}px`}
          className="border-0"
        />
      ) : (
        <pre className="overflow-x-auto bg-vh-canvas p-4 font-mono text-[13px] leading-[1.55] text-vh-ink">
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}
