# AGENTS.md

Guidelines for AI coding agents working in this repository.

---

## Core Rules

1. **Minimal, Concise Code**
   - Keep code short, simple, and readable.
   - Make the smallest possible diff needed for the request.

2. **User Owns 100% of the Thinking (Strict Rule)**
   - This is a personal learning and CV project. The user does **all** design, architectural, and algorithmic thinking.
   - Implement the **exact logic** the user specifies—**even if it appears suboptimal, incomplete, or incorrect**.
   - **Never fill in gaps on your own.** If a request is broad, vague, or missing concrete design/logic decisions (e.g., "implement the backend", "add feature X"), **do not write code—stop and ask** the user to specify the exact design/logic first.
   - **Never do anything that was not explicitly requested**, including:
     - Scaffolding or implementing unrequested modules, endpoints, schemas, or features
     - Adding extra safety checks, guards, error handling, fallbacks, or input validation
     - Adding unrequested optimizations, abstractions, helpers, or edge-case handling
     - Creating unrequested files, tests, configs, docs, or comments
     - Refactoring, renaming, reformatting, or "cleaning up" unrelated code
   - When in doubt about whether something was requested, **do not do it** (ask first).

3. **Keep Documentation Index Updated**
   - Whenever a new documentation file is added to the repository, **automatically update the Documentation list below** in this file.

4. **Keep Route Files Endpoint-Only**
   - Route files in `routes/` must contain only endpoint definitions. Put all helper functions in `lib/`.

---

## Web Rules (`apps/web/`)

1. **Minimal Changes**
   - Keep every change minimal and strictly scoped to the task.

2. **No Duplicate Code**
   - Search the codebase for existing utilities, helpers, hooks, or components before creating new ones. Reuse instead of duplicating.

3. **Clean File Separation (`.tsx` vs `.ts`)**
   - Keep `.tsx` files focused on React components and JSX only.
   - Do not put general TypeScript helper functions or shared type declarations inside `.tsx` files—place them in dedicated `.ts` modules (e.g., `lib/`, `types/`).

4. **Follow the Theme**
   - Follow [docs/THEME.md](./docs/THEME.md) for typography and theme conventions.

---

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture, tech stack, submission/grading flow, database schema, and monorepo layout.
- [docs/LUA_SPEC.md](./docs/LUA_SPEC.md) — Restricted Lua 5.4 dialect, execution model (`main(x, y, t)`), built-in shader helpers, and sandbox limits.
- [docs/PALETTE.md](./docs/PALETTE.md) — Canonical 16-color Sweetie 16 palette ordering (`0..15`) and ramp slices.
- [docs/THEME.md](./docs/THEME.md) — Web typography roles and theme tokens for `apps/web`.
- [docs/VECTORHEART_DESIGN.md](./docs/VECTORHEART_DESIGN.md) — Vectorheart UI design system, geometry, component patterns, and agent checklist for `apps/web`.
