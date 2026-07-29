# Branded auth emails

Out of the box Supabase sends auth mail from its own shared sender:

```
From:    Supabase Auth <noreply@mail.app.supabase.io>
Footer:  You're receiving this email because you signed up for an
         application powered by Supabase ⚡
```

For a health-care product that is a real trust problem — the sender does not match
the brand, and a recipient asked to click a link has no reason to believe it. It is
also **rate limited to a handful of emails per hour** on the shared sender, which is
not usable in production.

Two things have to change, and only the first one removes the Supabase identity:

1. **Custom SMTP** — changes the sender and drops the "powered by Supabase" footer.
2. **Custom templates** — the files in this folder.

The templates alone are not enough: without custom SMTP the mail still arrives from
`noreply@mail.app.supabase.io`.

## Files

| File | Supabase template |
| --- | --- |
| `confirm-signup.html` | Confirm signup |
| `confirm-signup.uk-en.html` | Confirm signup (bilingual uk + en) |
| `reset-password.html` | Reset password |
| `magic-link.html` | Magic Link |

All of them are table-based with inline styles and **no remote images** — Outlook
ignores modern CSS, and most clients block remote images by default, so a logo
loaded over HTTP would show as a broken box and make the mail look *more* like
phishing. The Medboard mark is drawn with a styled table cell instead.

### Localization caveat

Supabase stores exactly one template per email type — there is no per-locale
variant. So either:

- use the bilingual template (Ukrainian first, English below), or
- move sending behind a **Send Email auth hook** and render the localized template
  yourself. That is the only way to send a single-language email per recipient, and
  it needs the user's locale stored server-side (today the locale lives only in
  `localStorage`, see `apps/web/src/i18n/config.ts`).

## Setup

### 1. A domain you control

Pick a subdomain for transactional mail, e.g. `mail.medboard.app`. Do not send auth
mail from a free mailbox address — it will fail DMARC alignment and land in spam.

### 2. An SMTP provider

Resend, Postmark, SendGrid, or Amazon SES all work. Create the sender identity
(e.g. `no-reply@mail.medboard.app`) and add the DNS records the provider gives you:

- **SPF** — `TXT` on the sending domain authorizing the provider.
- **DKIM** — `CNAME`/`TXT` record(s) so the provider can sign your mail.
- **DMARC** — `TXT` on `_dmarc.<domain>`; start at `p=none` and tighten to
  `p=quarantine` once the reports look clean.

Wait for the provider to verify the domain before switching Supabase over, or the
first emails will bounce.

### 3. Point Supabase at it

Dashboard → **Project Settings → Authentication → SMTP Settings** → *Enable custom
SMTP*:

| Field | Value |
| --- | --- |
| Sender email | `no-reply@mail.medboard.app` |
| Sender name | `Medboard` |
| Host / Port | from your provider (587 with STARTTLS is the usual choice) |
| Username / Password | the provider's SMTP credentials |

The SMTP password is a **production secret**. It lives in the Supabase dashboard,
not in this repo — do not add it to `.env`.

### 4. Paste the templates

Dashboard → **Authentication → Email Templates**. For each type, set the subject and
paste the matching file's contents into the body.

Suggested subjects:

| Template | Subject |
| --- | --- |
| Confirm signup | `Підтвердьте адресу · Confirm your Medboard email` |
| Reset password | `Скидання пароля Medboard · Reset your password` |
| Magic Link | `Вхід у Medboard · Your sign-in link` |

Keep `{{ .ConfirmationURL }}`, `{{ .Email }}` and `{{ .SiteURL }}` intact — Supabase
substitutes them at send time. Removing `{{ .ConfirmationURL }}` produces an email
nobody can act on.

### 5. Check the redirect allow-list

**Authentication → URL Configuration**: set *Site URL* to the real origin and add
every environment you use to *Redirect URLs* (including
`http://localhost:3000/auth/callback` for local work). A confirmation link whose
target is not allow-listed silently redirects to the Site URL, which looks like the
link "did nothing".

### 6. Verify before trusting it

- Register a throwaway address and confirm the sender reads `Medboard`, with no
  Supabase footer.
- Open the raw headers and check `SPF=pass`, `DKIM=pass`, `DMARC=pass`.
- Run the HTML through a client-preview tool (Litmus / Email on Acid) or at minimum
  check Gmail web, Gmail iOS and Outlook desktop by hand.
- Confirm the link actually completes sign-up end to end — a branded email that
  dead-ends on a redirect error is worse than the default one.
