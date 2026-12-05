# Workflow: Implement a Feature Across Deliverables

1. Check `docs/PRD.md` and `reference/feature-matrix/` to confirm scope (MVP vs Phase 2+).
2. Update domain types, validation schemas, or state machine logic in `packages/shared` first.
3. Add unit tests in `packages/shared` for any business rule or fare/transition logic.
4. Implement UI & hooks in the target app(s):
   - `app-client/` (ensure both iOS & Android SafeArea + KeyboardAvoidingView)
   - `app-driver/` (ensure offline/poor-network feedback and camera permissions)
   - `website/` (ensure admin role check and responsive table/drawer behavior)
5. Run `pnpm typecheck` across the full monorepo before marking complete.
