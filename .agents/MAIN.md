# DrivePro `.agents` Main Index

Keep context lean: **read only the files/skills needed for the current task**. Never pre-load unrelated skills.

## Core Engineering & Reliability (Always Active)
- **Gravitas (Mandatory):** Follow the 6 invariants in every task — ground (read) before editing, stay in scope, verify with fresh command/test output after the last edit, never exact-retry a failure, satisfy acceptance criteria, and mark unverifiable claims honestly. Read [gravitas](skills/gravitas/SKILL.md) for multi-file changes, debugging, refactoring, or migrations (and [gravitas-typescript](skills/gravitas-typescript/SKILL.md) for TypeScript-specific checks).
- **Project Rules & Map:** Read [RULES.md](RULES.md) and [ARCHITECTURE_MAP.md](ARCHITECTURE_MAP.md) when working on domain logic, schemas, RLS, or cross-package boundaries.
- **No Fake Data:** Never invent metrics, testimonials, fake logos, or hardcoded mock data; wire to `@drivepro/shared` and Supabase or render honest empty/loading/error states.
- **Context-Limit Handoff:** If context is full or nearing its limit, proactively tell the user in chat to **switch to a new chat** (or use `/compact`) and provide a short handoff summary of what is done and what is next.

## Skills — Load Only When Necessary

| Task Area | Read Only When Needed |
|---|---|
| Any UI / visual design / audit / polish | [impeccable](skills/impeccable/SKILL.md) |
| New web page / marketing site / theme (`website/`) | [hallmark](skills/hallmark/SKILL.md) |
| Web React / Next.js / accessibility (`website/`) | [web-design-guidelines](skills/web-design-guidelines/SKILL.md), [react-best-practices](skills/react-best-practices/SKILL.md), [composition-patterns](skills/composition-patterns/SKILL.md) |
| Mobile UI / theme / native controls (`app-client/`, `app-driver/`) | [expo-design-system](skills/expo-design-system/SKILL.md), [expo-native-ui](skills/expo-native-ui/SKILL.md), [expo-ui](skills/expo-ui/SKILL.md) |
| Mobile navigation / motion / data / RN perf | [expo-router](skills/expo-router/SKILL.md), [expo-animation](skills/expo-animation/SKILL.md), [expo-data-fetching](skills/expo-data-fetching/SKILL.md), [react-native-skills](skills/react-native-skills/SKILL.md) |

## Workflows
- [new-feature.md](workflows/new-feature.md) · [add-migration.md](workflows/add-migration.md) · [pre-release-check.md](workflows/pre-release-check.md)
