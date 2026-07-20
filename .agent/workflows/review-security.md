---
description: Security-review the current change against OWASP Top 10:2025 (MedBoard)
---

# Workflow: Security review

Follow the canonical playbook: open and apply
`.claude/skills/security-review/SKILL.md` (plus `code-examples.md` and
`references.md` in that folder).

Steps:
1. Scope the diff (`git diff --stat main...HEAD`, then the full diff) and identify
   the trust boundary crossed (browser→API, API→DB, webhook→API, input→sink).
2. Trace tainted data end to end (source → sink). A finding needs a real path.
3. Account for MedBoard's built-in mitigations before flagging (Prisma
   parameterization, React escaping, global `SupabaseAuthGuard`, NestJS 5xx
   masking, httpOnly `sb-access-token`, `NEXT_PUBLIC_*`-only browser exposure).
4. Report findings with confidence (HIGH / MEDIUM / LOW) — prefer few, well-
   substantiated issues. Focus on Broken Access Control / IDOR in resolvers and
   use-cases, over-broad `@Public()`, secrets in `NEXT_PUBLIC_*`, and raw error
   leakage. Do not fix in the review pass unless asked.

Canonical repo guide: root `AGENTS.md` (§ Playbooks, § Error messages, § CI).
