# MedBoard — security rules (always on)

OWASP Top 10:2025, condensed. For deep review, follow `.claude/skills/security-review/`.

- **Access control (#1):** every mutation-by-id needs an ownership/role check in the
  use-case (application layer), not just the resolver. Justify every `@Public()`.
- **Secrets:** only `NEXT_PUBLIC_*` env vars are browser-safe. Never put the Supabase
  service-role key or JWT secret in a client bundle.
- **Tokens:** live in the httpOnly cookie `sb-access-token` — never localStorage.
- **File uploads:** validate on the server (type + size; PDF/JPEG/PNG/WebP, 10MB).
- **Injection:** Prisma parameterizes — flag only `$queryRawUnsafe`. Bound/escape any
  `new RegExp(userInput)` (ReDoS).
- **XSS:** React escapes by default — the risk is `dangerouslySetInnerHTML`.
- **CORS:** specific `WEB_ORIGIN` + credentials, never a wildcard.
- **Errors/logging:** never leak raw Supabase/GraphQL/infra text to users; never log
  passwords, tokens, or PII.
