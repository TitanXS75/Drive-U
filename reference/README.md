# Reference Workspace (`reference/`)

Place your extracted DriveU reverse-engineering notes, screen breakdowns, and feature findings here so we can analyze UX patterns and plan DrivePro's features systematically.

## How to Organize Content Here

* `ui-flows/` — Screen-by-screen navigation maps, booking form field lists, status steppers, and edge-case notes.
* `feature-matrix/` — Feature comparisons mapped to **MVP (v1.0)** vs **Phase 2+ (Future)** in `docs/PRD.md`.
* `assets-notes/` — Annotated screenshots, layout notes, or UX observations (heavy raw binaries/APKs/IPAs are ignored by `.gitignore` so the repo stays clean).

## Usage Policy

* Everything inside `reference/` is **read-only research input**.
* All code, API designs, UI components, copy, and visual assets built in `app-client/`, `app-driver/`, `website/`, `packages/`, and `supabase/` must be **100% original** to DrivePro.
* Do **not** store proprietary secrets, API keys, tokens, or third-party credentials inside `reference/`.
