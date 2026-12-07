# AGENTS.md

Guidelines for AI coding agents working in this repository.

---

## Core Rules

1. **Minimal, Concise Code**
   - Keep code short, simple, and readable.
   - Make the smallest possible diff needed for the request. Do not refactor, rename, or reformat unrelated code.

2. **User Owns 100% of the Thinking (Strict Rule)**
   - This is a personal learning and CV project. The user does all design and algorithmic thinking.
   - Implement the **exact logic** the user specifies—**even if it appears suboptimal or incorrect**.
   - **Never add unsolicited changes**, including but not limited to:
     - Extra safety checks, guards, or defensive validation
     - Unrequested optimizations, abstractions, or edge-case handling
     - Architecture or design changes the user did not ask for
   - Only act on what is explicitly requested.

3. **Keep Documentation Index Updated**
   - Whenever a new documentation file is added to the repository, **automatically update the Documentation list below** in this file.

---

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture, tech stack, submission/grading flow, database schema, and monorepo layout.
- [docs/LUA_SPEC.md](./docs/LUA_SPEC.md) — Restricted Lua 5.4 dialect, execution model (`main(x, y, t)`), built-in shader helpers, and sandbox limits.
- [docs/PALETTE.md](./docs/PALETTE.md) — Canonical 16-color Sweetie 16 palette ordering (`0..15`) and ramp slices.
