# Security Skill — References and Sources

Curated sources behind this skill, organized by category. Note: this repo is
**Next.js** (not Vite), so the browser-exposed env prefix is `NEXT_PUBLIC_`, not
`VITE_` — the underlying "public vars are inlined into the bundle" risk is identical.

---

## OWASP Official Resources

### OWASP Top 10:2025
- Official page: https://owasp.org/Top10/2025/en/
- Introduction: https://owasp.org/Top10/2025/0x00_2025-Introduction/
- What's new in 2025:
  - A03 expanded to "Software Supply Chain Failures" (was "Injection" at #3)
  - A10 is new: "Mishandling of Exceptional Conditions" (24 CWEs)
  - Broken Access Control remains #1
  - Security Misconfiguration moved from #5 to #2

### OWASP Top 10 2025 Categories

| # | Category | CWEs | % Apps Affected |
|---|----------|------|-----------------|
| A01 | Broken Access Control | 40 | 3.73% |
| A02 | Security Misconfiguration | 16 | 3.00% |
| A03 | Software Supply Chain Failures | 5 | New |
| A04 | Cryptographic Failures | 32 | 3.80% |
| A05 | Injection | 38 | — |
| A06 | Insecure Design | — | — |
| A07 | Authentication Failures | 36 | — |
| A08 | Software/Data Integrity Failures | — | — |
| A09 | Security Logging & Alerting Failures | 5 | — |
| A10 | Mishandling of Exceptional Conditions | 24 | New |

### ASVS 5.0 (Application Security Verification Standard)
- Official project: https://owasp.org/www-project-application-security-verification-standard/
- Levels: L1 (all apps), L2 (sensitive data), L3 (critical systems)

### OWASP Agentic AI Security (2026)
- 10 risk categories for AI apps (ASI01–ASI10): prompt injection, tool misuse,
  identity abuse, supply chain, code execution, memory poisoning, inter-agent
  comms, cascading failures, human-agent trust, rogue agents.

---

## Community Security Skills — Sources

### Sentry Security Review Skill (the model this skill follows)
- Repo: https://github.com/getsentry/skills → `plugins/sentry-skills/skills/security-review/SKILL.md`
- Key idea: confidence-based reporting (HIGH/MEDIUM/LOW) to kill false positives;
  trace data flow before flagging; understand framework mitigations.

### agamm OWASP Security Skill
- Repo: https://github.com/agamm/claude-code-owasp
- OWASP Top 10:2025 + ASVS 5.0 + Agentic AI in one skill; 20+ language quirks
  with unsafe/safe pairs.

### Trail of Bits Security Skills
- Repo: https://github.com/trailofbits/skills — professional audit tooling:
  `static-analysis` (CodeQL/Semgrep/SARIF), `insecure-defaults`,
  `differential-review`, `supply-chain-risk-auditor`, `variant-analysis`,
  `sharp-edges`, `constant-time-analysis`.

### Others
- Transilience AI community tools: https://github.com/transilienceai/communitytools
- Anthropic Cybersecurity Skills (754 mapped to MITRE ATT&CK/ATLAS, NIST): https://github.com/mukul975/Anthropic-Cybersecurity-Skills
- Awesome Claude Skills Security: https://github.com/Eyadkelleh/awesome-claude-skills-security

---

## Review Articles and Analysis

- TimOnWeb — 5 security skills compared (Sentry won): https://timonweb.com/ai/i-checked-5-security-skills-for-claude-code-only-one-is-worth-installing/
- Snyk — Top 9 Claude security skills (⚠️ "prompt injection found in 36% of skills tested — always review SKILL.md before installing"): https://snyk.io/articles/top-claude-skills-cybersecurity-hacking-vulnerability-scanning/
- Hardening Claude Code — review framework: https://medium.com/@emergentcap/hardening-claude-code-a-security-review-framework-and-the-prompt-that-does-it-for-you-c546831f2cec
- CSA — Secure Vibe Coding with Cursor Rules (R.A.I.L.G.U.A.R.D.): https://cloudsecurityalliance.org/blog/2025/05/06/secure-vibe-coding-level-up-with-cursor-rules-and-the-r-a-i-l-g-u-a-r-d-framework
- OWASP Top 10 2025 for developers: https://www.aikido.dev/blog/owasp-top-10-2025-changes-for-developers

---

## Cursor Security Resources
- cursor-security-rules: https://github.com/matank001/cursor-security-rules
- cursor.directory/rules/security: https://cursor.directory/rules/security
- Cursor security guide: https://www.mintmcp.com/blog/cursor-security
- Cursor CVEs (CurXecute CVE-2025-54135 — MCP config rewrite via Slack): https://ship-safe.co/blog/cursor-security-risks

---

## Additional Community Resources
- Everything Claude Code: https://github.com/affaan-m/everything-claude-code (security guide: `/the-security-guide.md`)
- Awesome Agent Skills: https://github.com/VoltAgent/awesome-agent-skills
- Awesome Claude Code: https://github.com/hesreallyhim/awesome-claude-code
- Claude Code security docs: https://code.claude.com/docs/en/security

---

## Stack-Specific Security Documentation
- React `dangerouslySetInnerHTML`: https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html
- DOMPurify: https://github.com/cure53/DOMPurify
- Next.js env vars (only `NEXT_PUBLIC_*` reach the browser bundle): https://nextjs.org/docs/app/building-your-application/configuring/environment-variables
- Supabase — never expose the service-role key to the client: https://supabase.com/docs/guides/api/api-keys
- Prisma — raw query safety (`$queryRaw` vs `$queryRawUnsafe`): https://www.prisma.io/docs/orm/prisma-client/queries/raw-database-access
- Sentry data scrubbing (if added later): https://docs.sentry.io/product/data-management-settings/scrubbing/

---

## CVE Databases and Security Tools
- NVD: https://nvd.nist.gov/ · CVE.org: https://www.cve.org/ · GitHub Advisories: https://github.com/advisories · Snyk DB: https://snyk.io/vuln/
- SAST: CodeQL (used in CI), Semgrep, SonarQube, Checkmarx
- DAST: OWASP ZAP, Burp Suite
- Dependency scanning: `pnpm audit` (in CI), GitHub dependency-review (in CI), Snyk, Socket.dev

---

## OWASP Cheat Sheets (quick references)
- Authentication: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- Authorization: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Input Validation: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html
- XSS Prevention: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
- SQL Injection Prevention: https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
- CSRF Prevention: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
- JWT Security: https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html
- File Upload: https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
- Logging: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- Error Handling: https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
- REST Security: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- Password Storage: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html

---

## Notable CVEs Relevant to This Stack

| CVE | Component | Impact |
|-----|-----------|--------|
| CVE-2025-59536 | Claude Code | Project code executing before trust dialog |
| CVE-2026-21852 | Claude Code | API traffic redirect via ANTHROPIC_BASE_URL |
| CVE-2025-54135 | Cursor (CurXecute) | MCP config rewrite via malicious Slack messages |
| Prototype Pollution | Various npm packages | Object injection via `__proto__` |
| ReDoS | User-provided regex | DoS via catastrophic backtracking |

---

*Review and update these references quarterly.*
