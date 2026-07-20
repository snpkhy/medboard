# Security Code Examples — Unsafe vs Safe Patterns

Each section shows a vulnerable pattern and its secure replacement, tailored to
this stack (Next.js + TypeScript web, NestJS/GraphQL api). Load the pattern that
matches the diff you're reviewing.

---

## 1. Cross-Site Scripting (XSS) via dangerouslySetInnerHTML

### UNSAFE — Rendering unsanitized HTML content

```tsx
function ContentPreview({ content }: { content: string }) {
  return (
    <article>
      {/* VULNERABLE — content could be: <img src=x onerror=alert(document.cookie)> */}
      <div dangerouslySetInnerHTML={{ __html: content }} />
    </article>
  );
}
```

### SAFE — DOMPurify sanitization

```tsx
import DOMPurify from 'dompurify';

function ContentPreview({ content }: { content: string }) {
  const sanitizedContent = useMemo(
    () =>
      DOMPurify.sanitize(content, {
        ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'ul', 'ol', 'li', 'a', 'h2', 'h3', 'blockquote', 'code', 'pre'],
        ALLOWED_ATTR: ['href', 'target', 'rel'],
        ALLOW_DATA_ATTR: false,
      }),
    [content],
  );

  return (
    <article>
      <div dangerouslySetInnerHTML={{ __html: sanitizedContent }} />
    </article>
  );
}
```

**Why:** React escapes text by default — the only XSS door in JSX is
`dangerouslySetInnerHTML`. DOMPurify strips script tags, event handlers, and
dangerous attributes; the allowlist permits only known-safe elements.

---

## 2. URL-Based XSS

### UNSAFE — Rendering user-provided URLs without validation

```tsx
function ExternalLink({ url, text }: { url: string; text: string }) {
  return <a href={url}>{text}</a>; // href="javascript:alert(1)"
}
```

### SAFE — Protocol validation

```tsx
function ExternalLink({ url, text }: { url: string; text: string }) {
  const safeUrl = useMemo(() => {
    try {
      const parsed = new URL(url);
      return ['http:', 'https:'].includes(parsed.protocol) ? url : '#';
    } catch {
      return '#';
    }
  }, [url]);

  return (
    <a href={safeUrl} rel="noopener noreferrer" target="_blank">
      {text}
    </a>
  );
}
```

**Why:** `new URL('javascript:alert(1)')` parses with `protocol: 'javascript:'`,
which the allowlist rejects. `rel="noopener noreferrer"` prevents the opened page
from reaching `window.opener`. Applies to employer website links, avatars, etc.

---

## 3. Secrets in NEXT_PUBLIC_* environment variables

### UNSAFE — Putting secrets in NEXT_PUBLIC_* vars

```typescript
// .env
NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY=eyJ... // ⚠️ inlined into the browser bundle
NEXT_PUBLIC_JWT_SECRET=supersecret

const key = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;
```

### SAFE — Only non-sensitive config is NEXT_PUBLIC_*

```typescript
// .env — browser-safe (public by design)
NEXT_PUBLIC_API_URL=https://api.example.com
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>   // anon key is designed to be public

// server-only — NEVER prefixed with NEXT_PUBLIC_
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
SUPABASE_JWT_SECRET=<jwt-secret>
SUPABASE_WEBHOOK_SECRET=<generated-secret>
```

**Why:** Next.js inlines `process.env.NEXT_PUBLIC_*` at build time, embedding the
value in shipped JS — anyone can read it. Service-role keys and JWT secrets must
stay server-only (used in route handlers / the API). The Supabase **anon** key is
intentionally public; the service-role key is not.

---

## 4. Sensitive data in browser storage

### UNSAFE — Storing secrets in localStorage

```typescript
localStorage.setItem('authToken', token);
localStorage.setItem('refreshToken', refreshToken);
localStorage.setItem('userCredentials', JSON.stringify({ email, password }));
```

### SAFE — httpOnly cookies for tokens (as MedBoard already does)

```typescript
// The access token lives in an httpOnly cookie `sb-access-token` set by middleware,
// not readable by JS. Never store refresh tokens or credentials in the browser.
// localStorage is fine only for non-sensitive UI prefs (locale, theme).
localStorage.setItem('medboard-locale', 'uk');
```

**Why:** Any JS on the page can read localStorage — one XSS and the attacker has
the token. MedBoard already stores the session in an httpOnly cookie; keep it that
way. Only non-secret preferences belong in localStorage.

---

## 5. Sensitive data in logs and error tracking

### UNSAFE — Logging full request/response data

```typescript
try {
  await authService.signIn({ email, password });
} catch (error) {
  console.error('Login failed:', { email, password, error }); // ⚠️ password in logs
}
```

### SAFE — Redact before logging

```typescript
try {
  await authService.signIn({ email, password });
} catch (error) {
  console.error('Login failed for user:', email); // no secret
}
```

**Why:** Passwords, tokens, and JWTs must never reach console output or an error
tracker. If you add Sentry later, configure `beforeSend` to strip `Authorization`
headers and cookies. OWASP A09.

---

## 6. Unvalidated file uploads (certificates)

### UNSAFE — No validation

```tsx
const handleUpload = (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  uploadCertificate(formData);
};
```

### SAFE — Client-side validation as defense in depth (server still validates)

```tsx
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB — matches the API limit

const handleUpload = (file: File) => {
  if (!ALLOWED_TYPES.includes(file.type)) {
    setError(t('certificates.fileTooLarge')); // localized, actionable
    return;
  }
  if (file.size > MAX_SIZE) {
    setError(t('certificates.fileTooLarge'));
    return;
  }
  const formData = new FormData();
  formData.append('file', file);
  uploadCertificate(formData);
};
```

**Why:** Client validation is UX (fast feedback) — the API MUST re-validate type
and size, because client checks are trivially bypassed. MedBoard's API already
enforces "Only PDF, JPEG, PNG or WebP" and the 10MB cap; keep both layers in sync.

---

## 7. Open redirect via URL parameters

### UNSAFE — Redirecting to an unvalidated URL

```typescript
const next = new URLSearchParams(window.location.search).get('next');
if (next) window.location.href = next; // ?next=https://evil.com
```

### SAFE — Only allow same-origin relative paths (as MedBoard's auth does)

```typescript
const next = new URLSearchParams(window.location.search).get('next');
const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : '/profile';
router.push(safeNext);
```

**Why:** The sign-in redirect must stay on our domain. Requiring a leading `/`
and rejecting `//` (protocol-relative) blocks `https://evil.com` and
`//evil.com`. This is exactly the guard in `useSignIn`.

---

## 8. RegExp Denial of Service (ReDoS)

### UNSAFE — User input directly in a regex

```typescript
const searchJobs = (query: string, jobs: Job[]) => {
  const regex = new RegExp(query, 'i'); // query = "(a+)+$" → catastrophic backtracking
  return jobs.filter((j) => regex.test(j.title));
};
```

### SAFE — Escape and bound the input (or don't use regex)

```typescript
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const searchJobs = (query: string, jobs: Job[]) => {
  const safe = escapeRegex(query.slice(0, 100));
  const regex = new RegExp(safe, 'i');
  return jobs.filter((j) => regex.test(j.title));
};
// Better: push search to Postgres (ILIKE / tsvector / pg_trgm) instead of regex.
```

**Why:** `escapeRegex` neutralizes metacharacters that cause catastrophic
backtracking; the length cap is defense in depth. For real search, prefer the DB.

---

## 9. Broken Access Control / IDOR (API) — the #1 risk

### UNSAFE — Acting on a resource by id without an ownership check

```typescript
async execute({ jobId, userId }: Input) {
  const job = await this.jobs.findById(jobId);
  return this.jobs.close(job.id); // ⚠️ any authenticated user can close any job
}
```

### SAFE — Verify ownership / role in the use-case

```typescript
async execute({ jobId, userId }: Input) {
  const job = await this.jobs.findById(jobId);
  if (!job) throw new NotFoundException('Job not found');
  if (job.employerId !== userId) {
    throw new ForbiddenException('You are not authorized to access this job');
  }
  return this.jobs.close(job.id);
}
```

**Why:** Authentication (who you are) is not authorization (what you may touch).
Every mutation on a resource identified by id needs an ownership/role check —
enforce it in the application layer, not just the resolver. OWASP A01.
