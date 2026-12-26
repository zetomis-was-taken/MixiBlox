import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { createQueryMock } from "../test-utils.js";
import { app } from "../app.js";
import { supabase } from "../lib/supabase.js";

const CHALLENGE_1 = {
  id: "11111111-1111-4111-8111-111111111111",
  slug: "hard-one",
  title: "Hard One",
  difficulty: "hard",
  grid_size: 32,
  is_animated: true,
  order_index: 1,
  first_preview_frame: "frame-0",
};

const CHALLENGE_2 = {
  id: "22222222-2222-4222-8222-222222222222",
  slug: "easy-one",
  title: "Easy One",
  difficulty: "easy",
  grid_size: 32,
  is_animated: false,
  order_index: 2,
  first_preview_frame: "easy-frame-0",
};

afterEach(() => {
  mock.restoreAll();
});

describe("Challenges routes", () => {
  it("GET /api/challenges returns paginated challenge summaries", async () => {
    const query = createQueryMock({ data: [CHALLENGE_1, CHALLENGE_2], count: 2 });
    mock.method(supabase, "from", () => query);

    const res = await app.request("/api/challenges?page=1&limit=10");
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      items: [
        {
          id: CHALLENGE_1.id,
          slug: CHALLENGE_1.slug,
          title: CHALLENGE_1.title,
          difficulty: "hard",
          gridSize: 32,
          isAnimated: true,
          previewFrames: ["frame-0"],
          orderIndex: 1,
        },
        {
          id: CHALLENGE_2.id,
          slug: CHALLENGE_2.slug,
          title: CHALLENGE_2.title,
          difficulty: "easy",
          gridSize: 32,
          isAnimated: false,
          previewFrames: ["easy-frame-0"],
          orderIndex: 2,
        },
      ],
      total: 2,
      page: 1,
      limit: 10,
      totalPages: 1,
    });
  });

  it("GET /api/challenges sorts by custom difficulty rank", async () => {
    mock.method(supabase, "from", () =>
      createQueryMock({ data: [CHALLENGE_1, CHALLENGE_2] }),
    );

    const res = await app.request("/api/challenges?sortBy=difficulty&order=asc");
    assert.equal(res.status, 200);
    const body = (await res.json()) as { items: Array<{ slug: string }> };
    assert.deepEqual(
      body.items.map((item) => item.slug),
      ["easy-one", "hard-one"],
    );
  });

  it("GET /api/challenges returns 400 for invalid query params", async () => {
    const res = await app.request("/api/challenges?page=0&sortBy=invalid");
    assert.equal(res.status, 400);
    const body = (await res.json()) as { code: string; details?: unknown[] };
    assert.equal(body.code, "BAD_REQUEST");
    assert.ok(Array.isArray(body.details) && body.details.length > 0);
  });

  it("GET /api/challenges/:slug returns detail or 404", async () => {
    const { first_preview_frame: _ignored, ...challenge2Base } = CHALLENGE_2;
    mock.method(supabase, "from", () =>
      createQueryMock({
        data: {
          ...challenge2Base,
          preview_frames: ["frame-0", "frame-1"],
        },
      }),
    );

    const foundRes = await app.request("/api/challenges/easy-one");
    assert.equal(foundRes.status, 200);
    const found = (await foundRes.json()) as {
      slug: string;
      previewFrames: string[];
    };
    assert.equal(found.slug, "easy-one");
    assert.equal("referenceLua" in found, false);
    assert.deepEqual(found.previewFrames, ["frame-0", "frame-1"]);

    mock.restoreAll();
    mock.method(supabase, "from", () => createQueryMock({ data: null }));

    const missingRes = await app.request("/api/challenges/does-not-exist");
    assert.equal(missingRes.status, 404);
  });

  it("GET /api/challenges returns 500 on database error", async () => {
    mock.method(supabase, "from", () =>
      createQueryMock({ error: { message: "db failure" } }),
    );

    const res = await app.request("/api/challenges");
    assert.equal(res.status, 500);
  });
});
