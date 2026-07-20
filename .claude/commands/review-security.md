---
description: Security-review the current branch/diff using MedBoard's security-review skill (OWASP Top 10:2025, confidence-based).
---
Run a security review of the current changes following the process in `.claude/skills/security-review/SKILL.md`, loading `code-examples.md` and `references.md` from that skill as needed.

Scope: $ARGUMENTS
- If `$ARGUMENTS` names a path or area, restrict the review to it.
- Otherwise review the branch diff: `git diff --stat main...HEAD` then `git diff main...HEAD`.

Delegate the review to the `security-reviewer` subagent (read-only). Trace tainted data source→sink, account for MedBoard's built-in mitigations (Prisma parameterization, React escaping, global `SupabaseAuthGuard`, NestJS 5xx masking) before flagging, and focus on Broken Access Control / IDOR in resolvers and use-cases, `@Public()` misuse, the REST auth webhook's signature verification, secrets leaking via `NEXT_PUBLIC_*`, and raw errors reaching users.

Report each finding as `Title · HIGH|MEDIUM|LOW · file:line · Data flow · Impact · Fix`, most severe first. Do not modify code. "No HIGH-confidence issues" is a valid result.
