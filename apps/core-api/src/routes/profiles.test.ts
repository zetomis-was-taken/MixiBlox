import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { createQueryMock, setFetchHandler, signTestJwt } from "../test-utils.js";
import { app } from "../app.js";
import {
  processStorageDeletionQueue,
  sweepOrphanedAvatars,
} from "../lib/profiles.js";
import { supabase } from "../lib/supabase.js";
import { logger } from "../lib/logger.js";

const USER_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_USER_ID = "22222222-2222-4222-8222-222222222222";

const PROFILE_ROW = {
  id: USER_ID,
  username: "shader_dev",
  avatar_url: null as string | null,
  created_at: "2026-01-01T00:00:00Z",
};

async function authHeaders(email?: string) {
  const token = await signTestJwt({ sub: USER_ID, email });
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

afterEach(() => {
  mock.restoreAll();
  setFetchHandler(null);
});

describe("Profiles routes", () => {
  it("GET /api/profiles/me requires auth and returns profile or 404", async () => {
    const unauth = await app.request("/api/profiles/me");
    assert.equal(unauth.status, 401);

    mock.method(supabase, "from", () => createQueryMock({ data: PROFILE_ROW }));
    const res = await app.request("/api/profiles/me", {
      headers: await authHeaders(),
    });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      id: USER_ID,
      username: "shader_dev",
      avatarUrl: null,
      createdAt: "2026-01-01T00:00:00Z",
    });

    mock.restoreAll();
    mock.method(supabase, "from", () => createQueryMock({ data: null }));
    const missing = await app.request("/api/profiles/me", {
      headers: await authHeaders(),
    });
    assert.equal(missing.status, 404);
  });

  it("PATCH /api/profiles/me/username validates payload, updates, and handles 409 conflict", async () => {
    const badRes = await app.request("/api/profiles/me/username", {
      method: "PATCH",
      headers: await authHeaders(),
      body: JSON.stringify({ username: "x" }),
    });
    assert.equal(badRes.status, 400);

    mock.method(supabase, "from", () =>
      createQueryMock({ data: { ...PROFILE_ROW, username: "new_name" } }),
    );
    const okRes = await app.request("/api/profiles/me/username", {
      method: "PATCH",
      headers: await authHeaders(),
      body: JSON.stringify({ username: "new_name" }),
    });
    assert.equal(okRes.status, 200);
    assert.equal(((await okRes.json()) as { username: string }).username, "new_name");

    mock.restoreAll();
    mock.method(supabase, "from", () =>
      createQueryMock({ error: { message: "duplicate", code: "23505" } }),
    );
    const conflictRes = await app.request("/api/profiles/me/username", {
      method: "PATCH",
      headers: await authHeaders(),
      body: JSON.stringify({ username: "taken_name" }),
    });
    assert.equal(conflictRes.status, 409);
  });

  it("PATCH /api/profiles/me/password verifies email, current password, and updates", async () => {
    const noEmailRes = await app.request("/api/profiles/me/password", {
      method: "PATCH",
      headers: await authHeaders(undefined),
      body: JSON.stringify({
        currentPassword: "oldPassword1",
        newPassword: "newPassword1",
      }),
    });
    assert.equal(noEmailRes.status, 400);

    setFetchHandler(
      async () =>
        new Response(
          JSON.stringify({ error: "invalid_grant", error_description: "Invalid login credentials" }),
          { status: 400, headers: { "Content-Type": "application/json" } },
        ),
    );
    const wrongPwRes = await app.request("/api/profiles/me/password", {
      method: "PATCH",
      headers: await authHeaders("dev@example.com"),
      body: JSON.stringify({
        currentPassword: "wrongPassword1",
        newPassword: "newPassword1",
      }),
    });
    assert.equal(wrongPwRes.status, 401);
    assert.equal(
      ((await wrongPwRes.json()) as { code: string }).code,
      "INVALID_CURRENT_PASSWORD",
    );

    setFetchHandler(
      async () =>
        new Response(
          JSON.stringify({
            code: "invalid_credentials",
            msg: "Invalid login credentials",
          }),
          { status: 400, headers: { "Content-Type": "application/json" } },
        ),
    );
    const codedWrongPwRes = await app.request("/api/profiles/me/password", {
      method: "PATCH",
      headers: await authHeaders("dev@example.com"),
      body: JSON.stringify({
        currentPassword: "wrongPassword1",
        newPassword: "newPassword1",
      }),
    });
    assert.equal(codedWrongPwRes.status, 401);
    assert.equal(
      ((await codedWrongPwRes.json()) as { code: string }).code,
      "INVALID_CURRENT_PASSWORD",
    );

    setFetchHandler(
      async () =>
        new Response(
          JSON.stringify({
            code: "over_request_rate_limit",
            msg: "Request rate limit reached",
          }),
          { status: 429, headers: { "Content-Type": "application/json" } },
        ),
    );
    const rateLimitRes = await app.request("/api/profiles/me/password", {
      method: "PATCH",
      headers: await authHeaders("dev@example.com"),
      body: JSON.stringify({
        currentPassword: "oldPassword1",
        newPassword: "newPassword1",
      }),
    });
    assert.equal(rateLimitRes.status, 500);

    setFetchHandler(async () => {
      throw new TypeError("fetch failed");
    });
    const networkErrRes = await app.request("/api/profiles/me/password", {
      method: "PATCH",
      headers: await authHeaders("dev@example.com"),
      body: JSON.stringify({
        currentPassword: "oldPassword1",
        newPassword: "newPassword1",
      }),
    });
    assert.equal(networkErrRes.status, 500);

    const logoutCalls: { url: string; auth: string | null }[] = [];
    setFetchHandler(async (input, init) => {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;
      if (url.includes("/auth/v1/logout")) {
        const headers = new Headers(init?.headers);
        logoutCalls.push({ url, auth: headers.get("Authorization") });
        return new Response(null, { status: 204 });
      }
      return new Response(
        JSON.stringify({
          access_token: "tok",
          token_type: "bearer",
          expires_in: 3600,
          refresh_token: "ref",
          user: { id: USER_ID, email: "dev@example.com" },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });
    const updateMock = mock.method(
      supabase.auth.admin,
      "updateUserById",
      async () => ({ data: { user: { id: USER_ID } }, error: null }),
    );

    const okRes = await app.request("/api/profiles/me/password", {
      method: "PATCH",
      headers: await authHeaders("dev@example.com"),
      body: JSON.stringify({
        currentPassword: "oldPassword1",
        newPassword: "newPassword1",
      }),
    });
    assert.equal(okRes.status, 200);
    assert.equal(updateMock.mock.callCount(), 1);
    assert.equal(logoutCalls.length, 1);
    assert.ok(logoutCalls[0].url.endsWith("/auth/v1/logout?scope=local"));
    assert.equal(logoutCalls[0].auth, "Bearer tok");

    mock.restoreAll();
    mock.method(supabase.auth.admin, "updateUserById", async () => ({
      data: { user: null },
      error: { message: "update failed" },
    }));
    const failUpdateRes = await app.request("/api/profiles/me/password", {
      method: "PATCH",
      headers: await authHeaders("dev@example.com"),
      body: JSON.stringify({
        currentPassword: "oldPassword1",
        newPassword: "newPassword1",
      }),
    });
    assert.equal(failUpdateRes.status, 500);
    assert.equal(logoutCalls.length, 2);
    assert.ok(logoutCalls[1].url.endsWith("/auth/v1/logout?scope=local"));
    assert.equal(logoutCalls[1].auth, "Bearer tok");
  });

  it("POST /api/profiles/me/avatar/upload-url validates contentType, cleans unused files, and returns signed URL", async () => {
    const badRes = await app.request("/api/profiles/me/avatar/upload-url", {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify({ contentType: "image/gif" }),
    });
    assert.equal(badRes.status, 400);

    const activeAvatarUrl = `https://test.supabase.co/storage/v1/object/public/avatars/${USER_ID}/active.png`;
    let profileResult: typeof PROFILE_ROW | null = {
      ...PROFILE_ROW,
      avatar_url: activeAvatarUrl,
    };
    const removedPaths: string[][] = [];
    const listedPrefixes: string[] = [];

    mock.method(supabase, "from", () =>
      createQueryMock({ data: profileResult }),
    );
    mock.method(supabase.storage, "from", () => ({
      list: async (prefix: string) => {
        listedPrefixes.push(prefix);
        return {
          data: [
            { name: "active.png", id: "1" },
            { name: "orphan.png", id: "2" },
            { name: "old_pending.webp", id: "3" },
            { name: "folder.png", id: null },
            { name: ".emptyFolderPlaceholder", id: "4" },
          ],
          error: null,
        };
      },
      remove: async (paths: string[]) => {
        removedPaths.push(paths);
        return { data: [], error: null };
      },
      createSignedUploadUrl: async (path: string) => ({
        data: {
          signedUrl: `https://test.supabase.co/upload/${path}`,
          token: "upload-token",
          path,
        },
        error: null,
      }),
    }));

    const okRes = await app.request("/api/profiles/me/avatar/upload-url", {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify({ contentType: "image/png" }),
    });
    assert.equal(okRes.status, 200);
    const body = (await okRes.json()) as {
      uploadUrl: string;
      token: string;
      path: string;
    };
    assert.equal(body.token, "upload-token");
    assert.ok(body.path.startsWith(`${USER_ID}/`));
    assert.ok(body.path.endsWith(".png"));
    assert.deepEqual(listedPrefixes, [USER_ID]);
    assert.deepEqual(removedPaths, [
      [`${USER_ID}/orphan.png`, `${USER_ID}/old_pending.webp`],
    ]);

    profileResult = null;
    const noProfileRes = await app.request("/api/profiles/me/avatar/upload-url", {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify({ contentType: "image/png" }),
    });
    assert.equal(noProfileRes.status, 200);
    assert.equal(listedPrefixes.length, 1);
    assert.equal(removedPaths.length, 1);
  });

  it("PATCH /api/profiles/me/avatar validates ownership, checks existence, and removes old avatar", async () => {
    const otherUserRes = await app.request("/api/profiles/me/avatar", {
      method: "PATCH",
      headers: await authHeaders(),
      body: JSON.stringify({ path: `${OTHER_USER_ID}/avatar.png` }),
    });
    assert.equal(otherUserRes.status, 400);

    const removedPaths: string[][] = [];
    let fileExists = false;
    mock.method(supabase.storage, "from", () => ({
      exists: async () => ({ data: fileExists, error: null }),
      getPublicUrl: (path: string) => ({
        data: {
          publicUrl: `https://test.supabase.co/storage/v1/object/public/avatars/${path}`,
        },
      }),
      remove: async (paths: string[]) => {
        removedPaths.push(paths);
        return { data: [], error: null };
      },
    }));

    const missingFileRes = await app.request("/api/profiles/me/avatar", {
      method: "PATCH",
      headers: await authHeaders(),
      body: JSON.stringify({ path: `${USER_ID}/new_avatar.png` }),
    });
    assert.equal(missingFileRes.status, 404);

    fileExists = true;
    const oldAvatarUrl = `https://test.supabase.co/storage/v1/object/public/avatars/${USER_ID}/old_avatar.png`;
    const newAvatarUrl = `https://test.supabase.co/storage/v1/object/public/avatars/${USER_ID}/new_avatar.png`;
    let fromCall = 0;
    mock.method(supabase, "from", () => {
      fromCall++;
      if (fromCall === 1) {
        return createQueryMock({ data: { ...PROFILE_ROW, avatar_url: oldAvatarUrl } });
      }
      return createQueryMock({ data: { ...PROFILE_ROW, avatar_url: newAvatarUrl } });
    });

    const okRes = await app.request("/api/profiles/me/avatar", {
      method: "PATCH",
      headers: await authHeaders(),
      body: JSON.stringify({ path: `${USER_ID}/new_avatar.png` }),
    });
    assert.equal(okRes.status, 200);
    assert.equal(((await okRes.json()) as { avatarUrl: string }).avatarUrl, newAvatarUrl);
    assert.deepEqual(removedPaths, [[`${USER_ID}/old_avatar.png`]]);
  });

  it("POST /api/profiles/me/avatar/upload-url skips recent unconfirmed avatars within the grace window", async () => {
    const now = Date.now();
    const removedPaths: string[][] = [];

    mock.method(supabase, "from", () =>
      createQueryMock({ data: PROFILE_ROW }),
    );
    mock.method(supabase.storage, "from", () => ({
      list: async () => ({
        data: [
          {
            name: "recent_created.png",
            id: "1",
            created_at: new Date(now - 60_000).toISOString(),
          },
          {
            name: "recent_updated.png",
            id: "2",
            created_at: null,
            updated_at: new Date(now - 60_000).toISOString(),
          },
          {
            name: "expired.png",
            id: "3",
            created_at: new Date(now - 11 * 60 * 1000).toISOString(),
          },
          {
            name: "no_timestamp.webp",
            id: "4",
          },
        ],
        error: null,
      }),
      remove: async (paths: string[]) => {
        removedPaths.push(paths);
        return { data: [], error: null };
      },
      createSignedUploadUrl: async (path: string) => ({
        data: {
          signedUrl: `https://test.supabase.co/upload/${path}`,
          token: "upload-token",
          path,
        },
        error: null,
      }),
    }));

    const res = await app.request("/api/profiles/me/avatar/upload-url", {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify({ contentType: "image/png" }),
    });
    assert.equal(res.status, 200);
    assert.deepEqual(removedPaths, [
      [`${USER_ID}/expired.png`, `${USER_ID}/no_timestamp.webp`],
    ]);
  });

  it("POST /api/profiles/me/avatar/upload-url paginates across more than 100 avatar files", async () => {
    const activeAvatarUrl = `https://test.supabase.co/storage/v1/object/public/avatars/${USER_ID}/active.png`;
    const listCalls: { prefix: string; options?: { limit?: number; offset?: number } }[] = [];
    const removedPaths: string[][] = [];
    const page1 = Array.from({ length: 100 }, (_, i) => ({
      name: `old_${i}.png`,
      id: `id-${i}`,
    }));
    const page2 = [
      { name: "old_100.png", id: "id-100" },
      { name: "active.png", id: "id-active" },
    ];

    mock.method(supabase, "from", () =>
      createQueryMock({ data: { ...PROFILE_ROW, avatar_url: activeAvatarUrl } }),
    );
    mock.method(supabase.storage, "from", () => ({
      list: async (prefix: string, options?: { limit?: number; offset?: number }) => {
        listCalls.push({ prefix, options });
        return {
          data: options?.offset === 100 ? page2 : page1,
          error: null,
        };
      },
      remove: async (paths: string[]) => {
        removedPaths.push(paths);
        return { data: [], error: null };
      },
      createSignedUploadUrl: async (path: string) => ({
        data: {
          signedUrl: `https://test.supabase.co/upload/${path}`,
          token: "upload-token",
          path,
        },
        error: null,
      }),
    }));

    const res = await app.request("/api/profiles/me/avatar/upload-url", {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify({ contentType: "image/png" }),
    });
    assert.equal(res.status, 200);
    assert.deepEqual(listCalls, [
      { prefix: USER_ID, options: { limit: 100, offset: 0 } },
      { prefix: USER_ID, options: { limit: 100, offset: 100 } },
    ]);
    assert.equal(removedPaths.length, 1);
    assert.equal(removedPaths[0].length, 101);
    assert.ok(removedPaths[0].includes(`${USER_ID}/old_0.png`));
    assert.ok(removedPaths[0].includes(`${USER_ID}/old_100.png`));
    assert.ok(!removedPaths[0].includes(`${USER_ID}/active.png`));
  });

  it("logs warnings and does not fail requests when avatar list or remove fails", async () => {
    const warnMock = mock.method(logger, "warn", () => {});

    mock.method(supabase, "from", () => createQueryMock({ data: PROFILE_ROW }));
    mock.method(supabase.storage, "from", () => ({
      list: async () => ({ data: null, error: { message: "list failed" } }),
      remove: async () => ({ data: null, error: { message: "remove failed" } }),
      createSignedUploadUrl: async (path: string) => ({
        data: {
          signedUrl: `https://test.supabase.co/upload/${path}`,
          token: "upload-token",
          path,
        },
        error: null,
      }),
    }));

    const listErrRes = await app.request("/api/profiles/me/avatar/upload-url", {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify({ contentType: "image/png" }),
    });
    assert.equal(listErrRes.status, 200);
    assert.equal(warnMock.mock.callCount(), 1);

    mock.method(supabase.storage, "from", () => ({
      list: async () => ({
        data: [{ name: "orphan.png", id: "1" }],
        error: null,
      }),
      remove: async () => ({ data: null, error: { message: "remove failed" } }),
      createSignedUploadUrl: async (path: string) => ({
        data: {
          signedUrl: `https://test.supabase.co/upload/${path}`,
          token: "upload-token",
          path,
        },
        error: null,
      }),
    }));

    const removeErrRes = await app.request("/api/profiles/me/avatar/upload-url", {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify({ contentType: "image/png" }),
    });
    assert.equal(removeErrRes.status, 200);
    assert.equal(warnMock.mock.callCount(), 2);

    const oldAvatarUrl = `https://test.supabase.co/storage/v1/object/public/avatars/${USER_ID}/old_avatar.png`;
    const newAvatarUrl = `https://test.supabase.co/storage/v1/object/public/avatars/${USER_ID}/new_avatar.png`;
    let fromCall = 0;
    mock.method(supabase, "from", () => {
      fromCall++;
      return createQueryMock({
        data: {
          ...PROFILE_ROW,
          avatar_url: fromCall === 1 ? oldAvatarUrl : newAvatarUrl,
        },
      });
    });
    mock.method(supabase.storage, "from", () => ({
      exists: async () => ({ data: true, error: null }),
      getPublicUrl: (path: string) => ({
        data: {
          publicUrl: `https://test.supabase.co/storage/v1/object/public/avatars/${path}`,
        },
      }),
      remove: async () => {
        throw new Error("storage offline");
      },
    }));

    const confirmRes = await app.request("/api/profiles/me/avatar", {
      method: "PATCH",
      headers: await authHeaders(),
      body: JSON.stringify({ path: `${USER_ID}/new_avatar.png` }),
    });
    assert.equal(confirmRes.status, 200);
    assert.equal(warnMock.mock.callCount(), 3);
  });

  it("processStorageDeletionQueue removes queued objects and clears only succeeded rows", async () => {
    const removed: Array<{ bucket: string; paths: string[] }> = [];
    const deletedIds: unknown[] = [];

    mock.method(supabase, "from", (table: string) => {
      assert.equal(table, "storage_deletion_queue");
      return {
        select: () => ({
          order: () => ({
            limit: async () => ({
              data: [
                { id: 1, bucket_id: "avatars", object_path: `${USER_ID}/a.png` },
                { id: 2, bucket_id: "avatars", object_path: `${USER_ID}/b.png` },
              ],
              error: null,
            }),
          }),
        }),
        delete: () => ({
          in: async (_col: string, ids: number[]) => {
            deletedIds.push(...ids);
            return { error: null };
          },
        }),
      };
    });

    mock.method(supabase.storage, "from", (bucket: string) => ({
      remove: async (paths: string[]) => {
        removed.push({ bucket, paths });
        return { data: [], error: null };
      },
    }));

    const count = await processStorageDeletionQueue();
    assert.equal(count, 2);
    assert.deepEqual(removed, [
      { bucket: "avatars", paths: [`${USER_ID}/a.png`, `${USER_ID}/b.png`] },
    ]);
    assert.deepEqual(deletedIds, [1, 2]);
  });

  it("sweepOrphanedAvatars removes aged orphans and deleted users' avatars while keeping active and recent files", async () => {
    const removedPaths: string[] = [];
    const oldIso = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const recentIso = new Date().toISOString();

    mock.method(supabase, "from", (table: string) => {
      assert.equal(table, "profiles");
      return createQueryMock({
        data: [
          {
            id: USER_ID,
            avatar_url: `https://test.supabase.co/storage/v1/object/public/avatars/${USER_ID}/active.png`,
          },
        ],
      });
    });

    mock.method(supabase.storage, "from", () => ({
      list: async (folder: string) => {
        if (folder === "") {
          return {
            data: [
              { id: null, name: USER_ID },
              { id: null, name: OTHER_USER_ID },
              { id: "file", name: ".emptyFolderPlaceholder" },
            ],
            error: null,
          };
        }
        if (folder === USER_ID) {
          return {
            data: [
              { id: "1", name: "active.png", created_at: oldIso },
              { id: "2", name: "orphan.png", created_at: oldIso },
              { id: "3", name: "fresh.png", created_at: recentIso },
            ],
            error: null,
          };
        }
        return {
          data: [{ id: "4", name: "deleted.png", created_at: oldIso }],
          error: null,
        };
      },
      remove: async (paths: string[]) => {
        removedPaths.push(...paths);
        return { data: [], error: null };
      },
    }));

    const removed = await sweepOrphanedAvatars();
    assert.equal(removed, 2);
    assert.deepEqual(removedPaths, [
      `${USER_ID}/orphan.png`,
      `${OTHER_USER_ID}/deleted.png`,
    ]);
  });
});
