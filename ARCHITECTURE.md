# MixiBlox — System Architecture

## 1. Project Overview

MixiBlox is an interactive web platform for learning **Fragment Shader** concepts through **Pixel Art** (32x32 grid) using **Lua**.

- **Per-Pixel Scripting:** Users write a Lua function evaluated independently for each pixel `(x, y, t)` to render static pixel art or 24 FPS animations.
- **Dual Execution Model:**
  - **Live Preview (Frontend):** Runs 100% in the browser inside a Web Worker using Lua WASM for instant, smooth rendering with zero backend CPU load.
  - **Verification & Highscores (Backend):** Runs asynchronously inside a sandboxed microservice when a user submits a solution, preventing client-side score tampering.
- **Zero-Cost Infrastructure:** Event-driven microservices architecture designed to run entirely on free tiers with no credit card required.

---

## 2. System Architecture

```text
+----------------------------------------------------------------------------+
|                   FRONTEND (Cloudflare Pages / Vercel)                     |
|   React + Vite + CodeMirror --> Web Worker (Lua WASM) --> Canvas 32x32     |
+------+-------------+--------------------------+----------------------------+
       ^             |                          |
       | 4. Push     | OAuth / JWT              | REST + Bearer JWT
       | (WebSocket) v                          v
       |     +-------+---------+   +------------+---------------+
       |     |  Supabase Auth  |   |  Core API (Hono)           |
       |     +-----------------+   |  Node.js + Docker          |
       |                           +------+---------------+-----+
       |                                  |               |
       |                       Read/Write |               | 1. Enqueue Job
       |                                  v               v
+------+------------+             +-------+---------+   +-+------------------+
| Supabase Realtime |<-- Change --+  Supabase DB    |   | Upstash QStash     |
+-------------------+             |  (PostgreSQL)   |   | (HTTP Queue)       |
                                  +-------+---------+   +---------+----------+
                                          ^                       |
                                          | 3. Save Result        | 2. Signed
                                          |    & Highscore        v    POST
                                          |             +---------+----------+
                                          +-------------+ Judge Worker       |
                                                        | Node.js + Lua WASM |
                                                        | Docker (Render/HF) |
                                                        +--------------------+
```

---

## 3. Tech Stack & Hosting

| Component | Technology | Free Hosting (No Card) | Responsibilities |
| :--- | :--- | :--- | :--- |
| **Frontend** | React, Vite, TypeScript, CodeMirror 6, `wasmoon` | Cloudflare Pages / Vercel | Code editor, 32x32 pixelated `<canvas>`, Web Worker running the 32x32 loop inside Lua WASM (returns one 4 KB RGBA buffer per frame). |
| **Core API** | Node.js / TypeScript (Hono, `@hono/node-server`) | Node.js 22 Docker (Render / Fly / Railway) | Stateless Supabase JWT verification, challenge and leaderboard APIs, submission creation (`PENDING`), and job publishing to QStash. |
| **Message Queue** | Serverless HTTP Queue | Upstash QStash | Asynchronous job queue with retries, dead-letter queue, and cryptographic request signing between Core API and Judge Worker. |
| **Judge Worker** | Node.js, `wasmoon`, Docker | Render / Hugging Face Spaces | Isolated Docker container that executes untrusted Lua code across test keyframes, compares pixel outputs, and updates highscores. |
| **Auth / DB / Realtime** | PostgreSQL, Auth, Realtime | Supabase | User authentication (OAuth / Email), primary relational storage, and WebSocket push notifications when submission rows change. |

---

## 4. Submission & Grading Flow

```text
[User] --(Submit Lua)--> [Core API] --(INSERT PENDING)--> [Supabase DB]
                             |
                       (Enqueue Job)
                             v
                      [Upstash QStash]
                             |
                   (Signed POST /grade)
                             v
                       [Judge Worker] --(Run Sandbox Keyframes)
                             |
                   (UPDATE Result & Highscore)
                             v
                       [Supabase DB] --(Realtime WS)--> [User UI]
```

1. **Live Coding:** All 24 FPS rendering runs locally inside the browser Web Worker without contacting the backend.
2. **Submit:** The frontend sends `POST /api/submissions` with `{ challengeId, luaCode }` and the Supabase JWT access token to **Core API**.
3. **Enqueue:** Core API verifies the JWT, inserts a `PENDING` record in **Supabase PostgreSQL**, publishes a job to **Upstash QStash**, and immediately responds with `202 Accepted`.
4. **Grade:** Upstash QStash sends a signed HTTP `POST /grade` request to **Judge Worker**.
5. **Verify & Persist:** Judge Worker runs the Lua code inside a hardened WASM sandbox across fixed keyframes (e.g., `t = 0, 0.5, 1.0, 2.0`), compares output pixels against the challenge reference, computes the score, and updates `submissions` and `highscores`.
6. **Notify:** **Supabase Realtime** broadcasts the updated submission row over WebSocket to the frontend.

---

## 5. Sandbox Security & Grading Strategy

- **Deterministic Shared Runtime (`packages/lua-runtime`):** Both the frontend Web Worker and backend Judge Worker share the same `wasmoon` version, coordinate system, and shader math helpers so browser previews match server grading pixel-for-pixel.
- **Restricted Lua Environment:** Strip `io`, `os`, `package`, `dofile`, `loadfile`, `require`, `string`, `table`, and `math.random`/`math.randomseed` (keeping table literals, indexing, and `#t`); expose only safe base globals, `math.*` (without RNG), and built-in shader helpers.
- **Execution Guards:** Enforce per-frame instruction limits via Lua `debug.sethook`, execute each job inside a Node.js `worker_threads` worker with a 2-second hard timeout, cap source code size (16 KB), and enforce Docker CPU/RAM limits with a non-root read-only container.
- **Keyframe Grading:** Static challenges evaluate `t = 0`; animated challenges evaluate 4–6 fixed timestamps instead of running 24 FPS continuously on the server.
- **Highscore Ranking:** Passing submissions (`100%` pixel match within allowed rounding tolerance) are ranked by shortest code length (code golf) and lowest execution time.

---

## 6. Database Schema (Supabase PostgreSQL)

Row Level Security (RLS) is enabled on all tables. Direct client writes to `submissions` and `highscores` are blocked; only backend services write using the server-side `service_role` key.

### `profiles`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK | Matches `auth.users.id` |
| `username` | `text` | UNIQUE, NOT NULL | Display handle |
| `avatar_url` | `text` | | User avatar URL |
| `created_at` | `timestamptz` | DEFAULT `now()` | Account creation time |

### `challenges`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK | Challenge identifier |
| `slug` | `text` | UNIQUE, NOT NULL | URL slug |
| `title` | `text` | NOT NULL | Challenge title |
| `difficulty` | `text` | NOT NULL | `easy`, `medium`, or `hard` |
| `grid_size` | `int` | DEFAULT `32` | Canvas width/height in pixels |
| `is_animated` | `boolean` | DEFAULT `false` | Whether time `t` is evaluated |
| `reference_lua` | `text` | NOT NULL | Canonical reference Lua shader |
| `preview_frames` | `jsonb` | NOT NULL, DEFAULT `'[]'` | Pre-rendered base64 preview frames |
| `test_frames` | `jsonb` | NOT NULL, DEFAULT `'[]'` | Pre-rendered base64 grading reference frames |
| `test_timestamps` | `jsonb` | NOT NULL | Array of keyframe timestamps (e.g., `[0, 0.5, 1.0]`) |
| `order_index` | `int` | NOT NULL | Curriculum ordering |

### `submissions`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK | Submission identifier |
| `user_id` | `uuid` | FK -> `profiles.id` | Submitting user |
| `challenge_id` | `uuid` | FK -> `challenges.id` | Target challenge |
| `lua_code` | `text` | NOT NULL | Submitted Lua source |
| `code_length` | `int` | NOT NULL | Character count for ranking |
| `status` | `text` | NOT NULL | `PENDING`, `PASSED`, `FAILED`, `TIMEOUT`, `ERROR` |
| `match_percent` | `float` | | Pixel accuracy percentage |
| `execution_ms` | `int` | | Total grading duration in ms |
| `error_message` | `text` | | Runtime or syntax error details |
| `created_at` | `timestamptz` | DEFAULT `now()` | Submission timestamp |

### `highscores`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `user_id` | `uuid` | PK, FK -> `profiles.id` | User identifier |
| `challenge_id` | `uuid` | PK, FK -> `challenges.id` | Challenge identifier |
| `best_submission_id` | `uuid` | nullable, FK -> `submissions.id` (`ON DELETE SET NULL`) | Reference to best submission |
| `best_code_length` | `int` | NOT NULL | Shortest passing code length |
| `best_execution_ms` | `int` | NOT NULL | Fastest execution time for tie-breaking |
| `achieved_at` | `timestamptz` | DEFAULT `now()` | Record timestamp |

### Relationships
- `profiles` 1 -> N `submissions`
- `challenges` 1 -> N `submissions`
- `profiles` + `challenges` -> 1 `highscores` (composite PK)
- `profiles` has a case-insensitive unique index (`profiles_username_lower_key`) on `lower(username)`.
- `highscores.best_submission_id` -> 1 `submissions.id` (nullable, `ON DELETE SET NULL`)

---

## 7. Monorepo Structure

Managed with `pnpm workspaces` so all apps share types and the Lua runtime engine.

```text
MixiBlox/
├── apps/
│   ├── web/              # React + Vite + CodeMirror + Web Worker canvas
│   ├── core-api/         # Hono API (JWT Auth, Challenges, Submissions, Leaderboard)
│   └── judge-worker/     # Node.js + Dockerfile (Sandboxed Lua WASM grader)
├── packages/
│   ├── lua-runtime/      # Shared wasmoon wrapper, shader helpers, 32x32 runner
│   └── shared/           # Shared TypeScript types and Zod validation schemas
├── ARCHITECTURE.md
└── package.json
```

In local development (`NODE_ENV=development`), `core-api` forwards grading jobs directly via HTTP to `http://localhost:4001/grade` on `judge-worker`. In production, setting `QSTASH_TOKEN` switches job dispatch automatically to Upstash QStash.
