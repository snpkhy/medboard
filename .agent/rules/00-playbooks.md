# MedBoard — playbooks & canonical guide

- The canonical project guide is root `AGENTS.md` (Antigravity loads it natively).
  Nested `apps/api/AGENTS.md` and `apps/web/AGENTS.md` apply when working there —
  enable **Settings → Agent → Load nested AGENTS.md files**.
- Reusable step-by-step playbooks live in `.claude/skills/*/SKILL.md` — they are
  plain Markdown; open and follow the one matching the task (see the Playbooks
  table in `AGENTS.md`). Actionable recipes are mirrored in `.agent/workflows/`.
- Tool-specific behavior overrides go in `GEMINI.md`; universal rules stay in `AGENTS.md`.
