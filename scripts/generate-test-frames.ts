import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { MixiLuaFactory } from "../packages/lua-runtime/dist/index.js";

const SEED_PATH = resolve(import.meta.dirname, "../supabase/seed.sql");

function packFrameBase64(indices: Uint8Array): string {
  const packed = new Uint8Array(indices.length / 2);
  for (let i = 0; i < packed.length; i++) {
    packed[i] = ((indices[i * 2] & 0x0f) << 4) | (indices[i * 2 + 1] & 0x0f);
  }
  return Buffer.from(packed).toString("base64");
}

async function renderTestFrames(
  factory: MixiLuaFactory,
  slug: string,
  luaCode: string,
  timestamps: number[],
): Promise<string[]> {
  const engine = await factory.createEngine({ mode: "judge" });
  try {
    const init = await engine.load(luaCode);
    if (!init.ok) {
      throw new Error(`Failed to load ${slug}: ${init.error.message}`);
    }

    const frames: string[] = [];

    for (let i = 0; i < timestamps.length; i++) {
      const render = await engine.renderFrame(timestamps[i]);
      if (!render.ok) {
        throw new Error(
          `Failed to render ${slug} at t=${timestamps[i]}: ${render.error.message}`,
        );
      }
      frames.push(packFrameBase64(render.frame.indices));
    }

    return frames;
  } finally {
    engine.dispose();
  }
}

async function main() {
  const source = readFileSync(SEED_PATH, "utf8");
  const eol = source.includes("\r\n") ? "\r\n" : "\n";
  const factory = new MixiLuaFactory();

  const headerPattern = /insert into public\.challenges \(([\s\S]*?)\)\s*values/;
  const headerMatch = source.match(headerPattern);
  if (!headerMatch) {
    throw new Error("Could not find insert into public.challenges header");
  }

  let output = source;
  if (!/\btest_frames\b/.test(headerMatch[1])) {
    output = output.replace(
      /(  preview_frames,\r?\n)(  order_index)/,
      `$1  test_frames,${eol}$2`,
    );
  }

  const rowPattern =
    /(    '([^']+)',\r?\n    '[^']+',\r?\n    '[^']+',\r?\n    \d+,\r?\n    (?:true|false),\r?\n    \$lua\$([\s\S]*?)\$lua\$,\r?\n    '(\[[^\]]*\])'::jsonb,\r?\n    '[^']*'::jsonb,\r?\n)(?:    '[^']*'::jsonb,\r?\n)?(    \d+\r?\n  \))/g;

  const matches = [...output.matchAll(rowPattern)];
  if (matches.length === 0) {
    throw new Error("No challenge rows matched in supabase/seed.sql");
  }

  const replacements: { start: number; end: number; text: string }[] = [];
  let totalFrames = 0;

  for (const match of matches) {
    const slug = match[2];
    const luaCode = match[3];
    const timestamps = JSON.parse(match[4]) as number[];
    const frames = await renderTestFrames(factory, slug, luaCode, timestamps);
    const json = JSON.stringify(frames);
    totalFrames += frames.length;

    replacements.push({
      start: match.index!,
      end: match.index! + match[0].length,
      text: `${match[1]}    '${json}'::jsonb,${eol}${match[5]}`,
    });
  }

  for (let i = replacements.length - 1; i >= 0; i--) {
    const r = replacements[i];
    output = output.slice(0, r.start) + r.text + output.slice(r.end);
  }

  if (!/test_frames\s*=\s*excluded\.test_frames/.test(output)) {
    output = output.replace(
      /(  preview_frames = excluded\.preview_frames,\r?\n)(  order_index = excluded\.order_index;)/,
      `$1  test_frames = excluded.test_frames,${eol}$2`,
    );
  }

  writeFileSync(SEED_PATH, output, "utf8");
  console.log(
    `Updated ${matches.length} challenges (${totalFrames} test frames) in supabase/seed.sql`,
  );
}

void main();
