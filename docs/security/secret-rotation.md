# Secret rotation and revocation procedure

Applies to the portfolio site (`sayed-portfolio`). Owner: Sayed Elghanam
(sole administrator). This document names secrets by purpose only. It
contains no secret values, keys, or tokens. Never add one here, in git,
in chat, in logs, or in screenshots.

## Secrets in use

| Secret | Purpose | Where it lives |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public URL of the Supabase project | Vercel env vars, local `.env.local` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable (anon) key; public by design, used by the browser client and the contact route | Vercel env vars, local `.env.local` |
| `SANITY_API_READ_TOKEN` | Server-only token for reading Sanity content | Vercel env vars, local `.env.local` |
| `REVALIDATION_SECRET` | Shared secret for the `/api/revalidate` webhook; travels as a query parameter today (see note below) | Vercel env vars, local `.env.local` |

No Supabase service-role (secret) key is used anywhere in this app. If one
is ever created for a future feature, it must never be committed, never be
placed in a `NEXT_PUBLIC_` variable, and its rotation follows the same
procedure below.

## When to rotate

- Any secret is suspected leaked (committed to git, pasted in chat, shown
  in a screenshot or screen recording, left in a log file).
- The revalidate secret appears in an access log, a Referer header, or a
  browser history (it travels in the query string).
- The Supabase publishable key is abused (spam inserts, unexpected traffic
  against the project).
- A person who knew a secret no longer needs access (not applicable today:
  Sayed is the only person with access).
- As a precaution after any repository or hosting-account compromise.

## Procedure

1. **Contain.** Do not delete evidence of the leak yet. Note the date,
   the secret involved, and how the leak was discovered.
2. **Rotate at the source (dashboard).**
   - Supabase keys: Supabase Dashboard → project → Settings → API →
     regenerate the affected key.
   - `SANITY_API_READ_TOKEN`: Sanity Manage → API → Tokens → revoke the
     old token and create a new one with the same read permissions.
   - `REVALIDATION_SECRET`: pick a new random value (at least 32
     characters from a password manager or `openssl rand -hex 32`).
3. **Update every place the value is stored.** Vercel Dashboard →
   project → Settings → Environment Variables (production), and the
   local `.env.local` (ignored by git; never commit it). Delete the old
   value from any note, chat message, or file where it appeared, if
   possible.
4. **Redeploy.** Trigger a redeploy so the running site picks up the new
   value. Verify the deploy is live before treating the rotation as done.
5. **Verify the old value is dead.** Confirm the old key/token no longer
   works (a request with it is rejected) and the site still works with
   the new value: the contact form submits, the inbox signs in, and
   Sanity content renders.
6. **Record.** Add a row to the rotation log below (date, secret, reason,
   who rotated, verification result). Keep the log in this file.

## Rotation log

| Date | Secret | Reason | Rotated by | Verified |
| --- | --- | --- | --- | --- |
| — | — | No rotation recorded yet | — | — |

## Notes

- The revalidate secret travels in the query string today, which is why
  its leak surface is larger than a header-carried secret. Moving it to
  an `Authorization` header with HMAC + timestamp replay protection is a
  separate hardening task (see the d-round findings); until then, treat
  any appearance of the value outside the env vars as a leak and rotate.
- The publishable key is public by design; rotating it is a response to
  abuse, not to disclosure. The real protection for the database is Row
  Level Security, not the key (see `hosted-controls.md`).
- Passwords are not rotated by this procedure: the admin password is a
  Supabase Auth credential and is reset through the app's
  "Forgot password?" flow, which sends a PKCE recovery link to the admin
  email.
