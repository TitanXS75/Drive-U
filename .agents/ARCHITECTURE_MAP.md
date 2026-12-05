# Architecture Map — DrivePro

Quick index for AI agents navigating the workspace:

| Directory | Owner / Runtime | Key Files |
| :--- | :--- | :--- |
| `packages/shared/` | Node / Browser / RN | `src/config/brand.ts`, `src/types/domain.ts`, `src/state/bookingLifecycle.ts`, `src/fare/estimator.ts`, `src/validation/schemas.ts` |
| `supabase/` | PostgreSQL + Deno | `migrations/0001_initial_schema.sql`, `migrations/0002_rls_policies.sql`, `seed.sql`, `functions/*/index.ts` |
| `app-client/` | Expo (iOS + Android) | `app.config.ts`, `src/lib/supabase.ts`, `src/navigation/`, `src/screens/` |
| `app-driver/` | Expo (iOS + Android) | `app.config.ts`, `src/lib/supabase.ts`, `src/lib/cloudinary.ts`, `src/navigation/`, `src/screens/` |
| `website/` | Vite + React (Web) | `src/lib/supabase.ts`, `src/pages/`, `src/components/` |
| `docs/` | Markdown Specs | `PRD.md`, `ARCHITECTURE.md`, `DATABASE_AND_API.md`, `DESIGN_SYSTEM.md`, `GUIDELINES.md`, `ROADMAP.md` |
| `reference/` | Research Notes | `ui-flows/`, `feature-matrix/`, `assets-notes/` |
