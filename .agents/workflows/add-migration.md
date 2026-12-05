# Workflow: Add a Database Migration

1. Create a sequentially numbered SQL file in `supabase/migrations/` (e.g., `0003_add_driver_zones.sql`).
2. Ensure every new table includes:
   - `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`
   - Explicit `SELECT`, `INSERT`, `UPDATE`, `DELETE` policies scoped by `auth.uid()` and `profiles.role`.
3. Update corresponding TypeScript interfaces and Zod schemas in `packages/shared/src/types/` and `packages/shared/src/validation/`.
4. Update `docs/DATABASE_AND_API.md` if schema contracts changed.
5. Run `pnpm typecheck` and `pnpm test` to verify all 3 apps compile against updated types.
