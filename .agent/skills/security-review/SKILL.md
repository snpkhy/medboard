---
name: security-review
description: >-
  Review MedBoard code for security vulnerabilities (OWASP Top 10:2025) with
  confidence-based, low-false-positive reporting. Use when reviewing auth,
  access control, GraphQL resolvers, file uploads, error handling, dependencies,
  env/secret handling, or before shipping anything that touches user data.
---

# Security Review — MedBoard

Tailored to this stack: **Next.js (web) + NestJS/GraphQL (api) + Prisma +
PostgreSQL + Redis + Supabase auth**. The goal is a review a senior engineer
would trust: **trace the data flow, understand the framework's built-in
mitigations, and only flag issues you can substantiate.**

## How to review (process)

1. **Scope the diff.** What changed, and what trust boundary does it cross
   (browser → API, API → DB, webhook → API, user input → query/render)?
2. **Trace tainted data end to end.** Where does untrusted input enter, and
   where does it reach a sink (DB, HTML, redirect, `RegExp`, file system, shell,
   another service)? A finding needs a real source→sink path.
3. **Account for existing mitigations** before flagging (see below). Prisma
   parameterizes queries; React escapes by default; NestJS masks 5xx; the global
   `SupabaseAuthGuard` protects every route. Don't report what the framework
   already handles.
4. **Report with confidence levels** and stop there — do not fix in a review
   pass unless asked.

## Confidence-based reporting (required)

For each finding, label confidence and justify:

- **HIGH** — clear exploitable path, minimal assumptions. Report prominently.
- **MEDIUM** — plausible but depends on context you couldn't fully verify. Say
  what would confirm it.
- **LOW** — defense-in-depth / hardening suggestion, not a confirmed vuln.

Prefer **fewer, well-substantiated findings** over a long list of maybes. If you
find nothing exploitable, say so — "no HIGH-confidence issues" is a valid result.

Report shape per finding: `Title · Confidence · File:line · Data flow (source→sink)
· Impact · Fix`.

## MedBoard-specific mitigations (don't false-positive on these)

- **SQL injection:** Prisma parameterizes; flag only raw `$queryRawUnsafe` /
  string-built SQL.
- **XSS:** React escapes by default. Real risk is `dangerouslySetInnerHTML`,
  unsanitized markdown/HTML, or `href`/`src` from user input.
- **AuthZ:** every API route is behind `SupabaseAuthGuard`; `@Public()` opts out.
  Scrutinize every `@Public()` and every ownership check ("is this the user's own
  resource?") — Broken Access Control is OWASP #1.
- **Secrets:** only `NEXT_PUBLIC_*` is safe in the browser. Anything secret must
  be server-only (no `NEXT_PUBLIC_` prefix).
- **Errors:** users must get friendly localized messages (`authErrors.*`,
  `getErrorMessage`); internals stay in `InternalServerErrorException` (masked).

## OWASP Top 10:2025 checklist (what to look for here)

- **A01 Broken Access Control** — missing ownership/role checks in resolvers &
  use-cases; IDOR (acting on another user's job/application/chat by id); an
  over-broad `@Public()`; webhook without signature verification.
- **A02 Security Misconfiguration** — CORS wildcard (must be `WEB_ORIGIN` +
  credentials); permissive cookies (must be httpOnly/secure/sameSite); verbose
  errors leaking internals; debug endpoints.
- **A03 Software Supply Chain** — new/updated deps (check `pnpm audit`,
  dependency-review); typosquats; postinstall scripts.
- **A04 Cryptographic Failures** — passwords must live in Supabase, never our DB;
  JWT verified via `SUPABASE_JWT_SECRET`; no weak/rolled-own crypto; TLS assumed.
- **A05 Injection** — raw SQL, `new RegExp(userInput)` (ReDoS), command/path
  injection, GraphQL query depth/complexity abuse.
- **A06 Insecure Design** — missing rate limiting on auth/email flows; no
  validation on state transitions (job/application status machine).
- **A07 Authentication Failures** — weak session handling; tokens in
  localStorage; missing email-confirmation gating; enumeration via error text.
- **A08 Software/Data Integrity** — unverified webhook payloads; unsigned data
  trusted; deserialization.
- **A09 Logging & Alerting Failures** — logging secrets/PII (passwords, tokens);
  or the opposite: no audit trail on security-relevant actions.
- **A10 Mishandling of Exceptional Conditions** — swallowed errors, fail-open
  auth, leaking stack traces to the client, unhandled rejections.

## References

- `references.md` — OWASP Top 10:2025 details, ASVS, cheat sheets, CVEs, tools.
- `code-examples.md` — unsafe→safe pairs for this stack (XSS, open redirect,
  ReDoS, secrets, storage, logging, uploads).

When reviewing, load `code-examples.md` for the concrete pattern that matches the
diff, and cite the relevant OWASP cheat sheet from `references.md` in your fix.
