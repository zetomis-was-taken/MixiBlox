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

  it("trims strings and filters out null, undefined, and empty parts", () => {
    assert.equal(
      buildCacheKey(["  challenges  ", "", "   ", null, undefined, "detail"]),
      `${CACHE_KEY_PREFIX}:challenges:detail`,
    );
  });

  it("encodes delimiter characters in parts and params", () => {
    assert.equal(
      buildCacheKey(["user:profile", "a b"], { filter: "x:y=z" }),
      `${CACHE_KEY_PREFIX}:user%3Aprofile:a%20b:filter=x%3Ay%3Dz`,
    );
  });

  it("sorts params deterministically and ignores empty values", () => {
    const a = buildCacheKey(["leaderboard"], {
      sort: "asc",
      page: 2,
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
      buildCacheKey(["challenges"], { a: "", b: null, c: undefined }),
      `${CACHE_KEY_PREFIX}:challenges`,
    );
  });
});
