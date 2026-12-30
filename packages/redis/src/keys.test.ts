import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CACHE_KEY_PREFIX, buildCacheKey } from "./keys.js";

describe("buildCacheKey", () => {
  it("prefixes parts with CACHE_KEY_PREFIX joined by colons", () => {
    assert.equal(
      buildCacheKey(["challenges", "two-sum", 1, true]),
      `${CACHE_KEY_PREFIX}:challenges:two-sum:1:true`,
    );
  });

  it("returns CACHE_KEY_PREFIX when parts array is empty", () => {
    assert.equal(buildCacheKey([]), CACHE_KEY_PREFIX);
  });

  it("preserves falsy non-null values in parts and params", () => {
    assert.equal(
      buildCacheKey(["items", 0, false], { page: 0, active: false }),
      `${CACHE_KEY_PREFIX}:items:0:false:active=false&page=0`,
    );
  });

  it("trims strings and filters out null, undefined, and empty parts", () => {
    assert.equal(
      buildCacheKey(["  challenges  ", "", "   ", null, undefined, "detail"]),
      `${CACHE_KEY_PREFIX}:challenges:detail`,
    );
  });

  it("encodes delimiter and percent characters in parts and params", () => {
    assert.equal(
      buildCacheKey(["user:profile", "a=1&b=2", "a%3Ab"], {
        " k:1 ": "x:y=z",
      }),
      `${CACHE_KEY_PREFIX}:user%3Aprofile:a%3D1%26b%3D2:a%253Ab:k%3A1=x%3Ay%3Dz`,
    );
    assert.notEqual(
      buildCacheKey(["challenges", "a=1&b=2"]),
      buildCacheKey(["challenges"], { a: 1, b: 2 }),
    );
    assert.notEqual(
      buildCacheKey(["a:b"]),
      buildCacheKey(["a%3Ab"]),
    );
  });

  it("trims param keys, skips empty keys, and sorts deterministically after trimming", () => {
    const a = buildCacheKey(["leaderboard"], {
      " sort ": "asc",
      page: 2,
      "": "ignored",
      "   ": "also-ignored",
      empty: "   ",
      missing: undefined,
      nothing: null,
    });
    const b = buildCacheKey(["leaderboard"], {
      page: 2,
      sort: "asc",
    });

    assert.equal(a, `${CACHE_KEY_PREFIX}:leaderboard:page=2&sort=asc`);
    assert.equal(a, b);
  });

  it("omits trailing colon when params has no valid entries", () => {
    assert.equal(
      buildCacheKey(["challenges"], { a: "", b: null, c: undefined, "  ": 1 }),
      `${CACHE_KEY_PREFIX}:challenges`,
    );
  });
});
