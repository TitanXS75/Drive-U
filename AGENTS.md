# DrivePro Agent Rules

Always refer to [.agents/MAIN.md](.agents/MAIN.md) as the main index for rules, architecture, workflows, and skills.

## Always-On Principles
1. **Gravitas First:** Read target files/callers before editing, stay in scope, never exact-retry a failed approach, verify with fresh command/test output after your last edit, and never claim unverified results. For non-trivial engineering, debugging, or refactoring, read [.agents/skills/gravitas/SKILL.md](.agents/skills/gravitas/SKILL.md).
2. **Avoid Token Bloat (On-Demand Skills):** Do **not** pre-read all skills. Load only the specific skill(s) in `.agents/skills/` required for the current task (see [.agents/MAIN.md](.agents/MAIN.md)):
   - **UI / Design:** Read `impeccable` for UI work; read `hallmark` for new web pages/themes (`website/`); load only the relevant `expo-*` / `react-*` / `web-design-guidelines` skills for the surface you are editing.
3. **Engineering & Data Integrity:** Follow [.agents/RULES.md](.agents/RULES.md). Never invent fake data, placeholder metrics, mock testimonials, or fake logos.
4. **Context-Limit Handoff:** Whenever the conversation context is full or nearing its limit (or after a long multi-step milestone), explicitly tell the user in chat to **switch to a new chat** and include a brief handoff summary (completed work, modified files, and the next step).
