import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ApiErrorResponseSchema,
  LuaCodeSchema,
  MAX_PAGE_LIMIT,
  PaginationQuerySchema,
  SortOrderSchema,
  createPaginatedResponseSchema,
} from "../../index.js";

describe("Common API schemas", () => {
  it("parses valid pagination and error payloads", () => {
    const paginatedStrings = createPaginatedResponseSchema(LuaCodeSchema);
    assert.equal(
      paginatedStrings.safeParse({
        items: ["return 1"],
        total: 1,
        page: 1,
        limit: 1,
        totalPages: 1,
      }).success,
      true,
    );

    assert.equal(
      ApiErrorResponseSchema.safeParse({
        code: "VALIDATION_ERROR",
        message: "Invalid input",
        details: [{ path: "luaCode", message: "Lua code cannot be empty" }],
      }).success,
      true,
    );
  });

  it("rejects invalid sort order, pagination, and error edge cases", () => {
    assert.equal(SortOrderSchema.safeParse("up").success, false);
    assert.equal(PaginationQuerySchema.safeParse({ page: 0 }).success, false);
    assert.equal(PaginationQuerySchema.safeParse({ limit: 0 }).success, false);
    assert.equal(
      PaginationQuerySchema.safeParse({ limit: MAX_PAGE_LIMIT + 1 }).success,
      false,
    );
    assert.equal(
      ApiErrorResponseSchema.safeParse({ code: "", message: "Error" }).success,
      false,
    );
    assert.equal(
      ApiErrorResponseSchema.safeParse({ code: "ERR", message: "" }).success,
      false,
    );
  });
});
