import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import {
  COLORS,
  GRID_HEIGHT,
  GRID_WIDTH,
  LUA_FORBIDDEN_GLOBALS,
  LUA_FORBIDDEN_MATH,
  PALETTE_RGB,
  PIXEL_COUNT,
  RGBA_BUFFER_SIZE,
  MixiLuaFactory,
} from "../index.js";

describe("MixiLuaEngine", () => {
  let factory: MixiLuaFactory;

  before(() => {
    factory = new MixiLuaFactory();
  });

  it("renders a 32x32 frame with matching indices and RGBA values", async () => {
    const engine = await factory.createEngine();
    try {
      const init = await engine.load(`
        function main(x, y, t)
          if x == 0 and y == 0 then return DARK_TEAL end
          if x == 31 and y == 31 then return CYAN end
          if x == 1 and y == 0 then return floor(t) end
          return BLACK
        end
      `);
      assert.equal(init.ok, true);

      const res = await engine.renderFrame(6);
      assert.equal(res.ok, true);
      if (!res.ok) return;

      assert.equal(res.frame.width, GRID_WIDTH);
      assert.equal(res.frame.height, GRID_HEIGHT);
      assert.equal(res.frame.indices.length, PIXEL_COUNT);
      assert.equal(res.frame.rgba.length, RGBA_BUFFER_SIZE);

      assert.equal(res.frame.indices[0], COLORS.DARK_TEAL);
      assert.equal(res.frame.indices[1], COLORS.RED);
      assert.equal(res.frame.indices[PIXEL_COUNT - 1], COLORS.CYAN);

      const darkTealRgb = PALETTE_RGB[COLORS.DARK_TEAL];
      assert.deepEqual(Array.from(res.frame.rgba.slice(0, 4)), [
        darkTealRgb[0],
        darkTealRgb[1],
        darkTealRgb[2],
        255,
      ]);
    } finally {
      engine.dispose();
    }
  });

  it("exposes W, H, PI, and all 16 color constants", async () => {
    const engine = await factory.createEngine();
    try {
      const checks = Object.entries(COLORS)
        .map(([name, id]) => `assert(${name} == ${id})`)
        .join("\n");

      const init = await engine.load(`
        assert(W == 32)
        assert(H == 32)
        assert(PI > 3.14 and PI < 3.15)
        ${checks}
        function main() return WHITE end
      `);
      assert.equal(init.ok, true);
    } finally {
      engine.dispose();
    }
  });

  it("normalizes all return value types according to spec", async () => {
    const engine = await factory.createEngine();
    try {
      const init = await engine.load(`
        function main(x, y, t)
          if y ~= 0 then return 0 end
          if x == 0 then return nil end
          if x == 1 then return false end
          if x == 2 then return true end
          if x == 3 then return 0 / 0 end
          if x == 4 then return -1 / 0 end
          if x == 5 then return 1 / 0 end
          if x == 6 then return -5 end
          if x == 7 then return 99 end
          if x == 8 then return 15.9 end
          if x == 9 then return {} end
          if x == 10 then return "7" end
          return 0
        end
      `);
      assert.equal(init.ok, true);

      const res = await engine.renderFrame(0);
      assert.equal(res.ok, true);
      if (!res.ok) return;

      assert.deepEqual(
        Array.from(res.frame.indices.slice(0, 11)),
        [0, 0, 1, 0, 0, 15, 0, 15, 15, 0, 0],
      );
    } finally {
      engine.dispose();
    }
  });

  it("provides deterministic shader helpers and math shortcuts", async () => {
    const engine = await factory.createEngine();
    try {
      const init = await engine.load(`
        math.floor = nil
        assert(clamp(-5, 0, 10) == 0)
        assert(clamp(15, 0, 10) == 10)
        assert(mix(10, 20, 0.5) == 15)
        assert(step(5, 4) == 0)
        assert(step(5, 5) == 1)
        assert(smoothstep(1, 1, 1) == 1)
        assert(smoothstep(1, 1, 0) == 0)
        assert(smoothstep(0, 1, 0.5) == 0.5)
        assert(abs(fract(2.75) - 0.75) < 1e-9)
        assert(sign(-3) == -1 and sign(0) == 0 and sign(3) == 1)
        assert(length(3, 4) == 5)
        assert(dist(1, 2, 4, 6) == 5)
        assert(dot(2, 3, 4, 5) == 23)
        assert(round(2.6) == 3 and round(2.4) == 2)
        local h1 = hash(12, 34)
        local h2 = hash(12, 34)
        assert(h1 == h2 and h1 >= 0 and h1 < 1)
        function main() return GREEN end
      `);
      assert.equal(init.ok, true);
    } finally {
      engine.dispose();
    }
  });

  it("strips forbidden globals and non-deterministic math functions", async () => {
    const engine = await factory.createEngine();
    try {
      const globalChecks = LUA_FORBIDDEN_GLOBALS.map(
        (name) => `assert(${name} == nil)`,
      ).join("\n");
      const mathChecks = LUA_FORBIDDEN_MATH.map(
        (name) => `assert(math.${name} == nil)`,
      ).join("\n");

      const init = await engine.load(`
        ${globalChecks}
        ${mathChecks}
        function main() return BLACK end
      `);
      assert.equal(init.ok, true);
    } finally {
      engine.dispose();
    }
  });

  it("rejects source exceeding maxSourceSizeBytes", async () => {
    const engine = await factory.createEngine({
      limits: { maxSourceSizeBytes: 32 },
    });
    try {
      const res = await engine.load("function main() return 1 end" + " ".repeat(20));
      assert.equal(res.ok, false);
      if (!res.ok) {
        assert.equal(res.error.code, "SOURCE_TOO_LARGE");
      }
    } finally {
      engine.dispose();
    }
  });

  it("reports SYNTAX_ERROR and MISSING_MAIN", async () => {
    const engine1 = await factory.createEngine();
    try {
      const syntaxRes = await engine1.load("function main( return 1 end");
      assert.equal(syntaxRes.ok, false);
      if (!syntaxRes.ok) {
        assert.equal(syntaxRes.error.code, "SYNTAX_ERROR");
      }
    } finally {
      engine1.dispose();
    }

    const engine2 = await factory.createEngine();
    try {
      const missingRes = await engine2.load("local x = 42");
      assert.equal(missingRes.ok, false);
      if (!missingRes.ok) {
        assert.equal(missingRes.error.code, "MISSING_MAIN");
      }
    } finally {
      engine2.dispose();
    }
  });

  it("enforces instruction limits in both init and renderFrame", async () => {
    const engine1 = await factory.createEngine();
    try {
      const initRes = await engine1.load("while true do end function main() return 0 end");
      assert.equal(initRes.ok, false);
      if (!initRes.ok) {
        assert.equal(initRes.error.code, "INSTRUCTION_LIMIT");
      }
    } finally {
      engine1.dispose();
    }

    const engine2 = await factory.createEngine();
    try {
      const initRes = await engine2.load("function main() while true do end end");
      assert.equal(initRes.ok, true);

      const frameRes = await engine2.renderFrame(0);
      assert.equal(frameRes.ok, false);
      if (!frameRes.ok) {
        assert.equal(frameRes.error.code, "INSTRUCTION_LIMIT");
      }
    } finally {
      engine2.dispose();
    }
  });

  it("enforces maxMemoryBytes in both init and renderFrame", async () => {
    const engine1 = await factory.createEngine({
      limits: { maxMemoryBytes: 512 * 1024 },
    });
    try {
      const initRes = await engine1.load(`
        local t = {}
        for i = 1, 100000 do t[i] = { i, i, i, i } end
        function main() return 0 end
      `);
      assert.equal(initRes.ok, false);
      if (!initRes.ok) {
        assert.equal(initRes.error.code, "RUNTIME_ERROR");
        assert.match(initRes.error.message, /not enough memory/i);
      }
    } finally {
      engine1.dispose();
    }

    const engine2 = await factory.createEngine({
      limits: { maxMemoryBytes: 512 * 1024 },
    });
    try {
      const initRes = await engine2.load(`
        local t = {}
        function main(x, y)
          for i = 1, 1000 do t[#t + 1] = { x, y, i, i } end
          return 0
        end
      `);
      assert.equal(initRes.ok, true);

      const frameRes = await engine2.renderFrame(0);
      assert.equal(frameRes.ok, false);
      if (!frameRes.ok) {
        assert.equal(frameRes.error.code, "RUNTIME_ERROR");
        assert.match(frameRes.error.message, /not enough memory/i);
      }
    } finally {
      engine2.dispose();
    }
  });

  it("prevents spoofing INSTRUCTION_LIMIT and stringifies non-string errors", async () => {
    const engine1 = await factory.createEngine();
    try {
      const spoofRes = await engine1.load('error("INSTRUCTION_LIMIT", 0)');
      assert.equal(spoofRes.ok, false);
      if (!spoofRes.ok) {
        assert.equal(spoofRes.error.code, "RUNTIME_ERROR");
      }
    } finally {
      engine1.dispose();
    }

    const engine2 = await factory.createEngine();
    try {
      const tableErrRes = await engine2.load("error({ a = 1 })");
      assert.equal(tableErrRes.ok, false);
      if (!tableErrRes.ok) {
        assert.equal(tableErrRes.error.code, "RUNTIME_ERROR");
        assert.equal(typeof tableErrRes.error.message, "string");
      }
    } finally {
      engine2.dispose();
    }
  });

  it("rejects calling load more than once on the same engine", async () => {
    const engine = await factory.createEngine();
    try {
      const first = await engine.load("function main() return 1 end");
      assert.equal(first.ok, true);

      const second = await engine.load("function main() return 2 end");
      assert.equal(second.ok, false);
      if (!second.ok) {
        assert.equal(second.error.code, "RUNTIME_ERROR");
      }
    } finally {
      engine.dispose();
    }
  });

  it("routes print only in preview mode and handles dispose safely", async () => {
    const logs: string[] = [];
    const previewEngine = await factory.createEngine({
      mode: "preview",
      onPrint: (msg) => logs.push(msg),
    });
    await previewEngine.load('print("hi", 42) function main() return 0 end');
    previewEngine.dispose();
    previewEngine.dispose();

    assert.deepEqual(logs, ["hi\t42"]);

    const afterLoad = await previewEngine.load("function main() return 0 end");
    assert.equal(afterLoad.ok, false);

    const afterFrame = await previewEngine.renderFrame(0);
    assert.equal(afterFrame.ok, false);

    const judgeLogs: string[] = [];
    const judgeEngine = await factory.createEngine({
      mode: "judge",
      onPrint: (msg) => judgeLogs.push(msg),
    });
    try {
      await judgeEngine.load('print("silent") function main() return 0 end');
      assert.deepEqual(judgeLogs, []);
    } finally {
      judgeEngine.dispose();
    }
  });

  it("supports a custom gridSize for globals, loop bounds, and frame buffers", async () => {
    const gridSize = 16;
    const expectedPixels = gridSize * gridSize;
    const engine = await factory.createEngine({ gridSize });
    try {
      const init = await engine.load(`
        assert(W == ${gridSize})
        assert(H == ${gridSize})
        function main(x, y)
          if x == 0 and y == 0 then return RED end
          if x == W - 1 and y == H - 1 then return CYAN end
          return BLACK
        end
      `);
      assert.equal(init.ok, true);

      const res = await engine.renderFrame(0);
      assert.equal(res.ok, true);
      if (!res.ok) return;

      assert.equal(res.frame.width, gridSize);
      assert.equal(res.frame.height, gridSize);
      assert.equal(res.frame.indices.length, expectedPixels);
      assert.equal(res.frame.rgba.length, expectedPixels * 4);
      assert.equal(res.frame.indices[0], COLORS.RED);
      assert.equal(res.frame.indices[expectedPixels - 1], COLORS.CYAN);
    } finally {
      engine.dispose();
    }
  });

  it("rejects non-integer or non-positive gridSize", async () => {
    for (const gridSize of [0, -4, 3.5]) {
      await assert.rejects(
        () => factory.createEngine({ gridSize }),
        RangeError,
      );
    }
  });

  it("classifies load-time out-of-memory errors as RUNTIME_ERROR", async () => {
    const engine = await factory.createEngine({
      limits: { maxMemoryBytes: 65_536 },
    });
    try {
      const code = `local t = {${Array.from({ length: 5000 }, () => "1").join(",")}} function main() return t[1] end`;
      const res = await engine.load(code);
      assert.equal(res.ok, false);
      if (!res.ok) {
        assert.equal(res.error.code, "RUNTIME_ERROR");
      }
    } finally {
      engine.dispose();
    }
  });
});
