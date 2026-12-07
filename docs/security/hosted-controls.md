# Hosted-service security controls

Facts about the security controls this app delegates to hosted Supabase.
Everything below is either verifiable from the repository (cited) or
marked explicitly as dashboard-only (verifiable only in the Supabase
Dashboard, not from code). No secret values, keys, or tokens appear in
this document.

## SEC-CTL-05 — Password hashing: delegated to Supabase Auth

- Passwords are handled only by hosted Supabase Auth. The repository
  contains no password-hashing code: no bcrypt, Argon2, scrypt, or
  hand-rolled hashing anywhere in `src/` (verifiable by searching the
  repo for those terms).
- The admin account signs in with an email + password stored in Supabase
  Auth. The app never sees, stores, or compares the password itself.
- Password policy (minimum length, breach screening) is a Supabase
  project setting. **Dashboard-only:** the exact policy in force is
  whatever the Supabase Dashboard shows for this project; it is not
  verifiable from code. The app enforces a minimum of 8 characters on
  the password-reset form (`src/components/admin/PasswordResetForm.tsx`).
- Password reset goes through the PKCE recovery link sent to the admin
  email (`/auth/callback` exchanges the code server-side).

## SEC-CTL-06 — Database access isolation and network restrictions

- The database is hosted Supabase (project `sayed-portfolio`, region
  `eu-central-1`; see `docs/supabase-contact-inbox.md`). The app reaches
  it only through the public Supabase URL with the publishable key.
- This app owns no database server, no listener, and no connection
  string of its own, so there is no app-side network binding to verify.
- **Dashboard-only / hosted-service property:** that the database has no
  unauthenticated public listener and that direct database connections
  are restricted to Supabase's own network controls is a property of the
  hosted Supabase project, not something this repository configures or
  can prove from code. Direct Postgres access uses Supabase's connection
  pooler with project credentials held by the owner only.
- The only database paths the app uses are the Supabase client libraries
  (`@supabase/ssr` in the browser, `@supabase/supabase-js` on the
  server); no other database connection string exists in the repo.

## SEC-CTL-08 — Database least privilege (anon-key role grants)

The grants below are verifiable from the repository migration
`supabase/migrations/20261114155107_contact_inquiries.sql`. The migration
revokes all privileges first, then grants only these:

| Role | Table | Granted |
| --- | --- | --- |
| `anon`, `authenticated` | `contact_inquiries` | `INSERT` on (`name`, `email`, `whatsapp`, `project_type`, `budget`, `message`) only, with check `status = 'new'` |
| `authenticated` | `contact_inquiries` | `SELECT`, `DELETE`; `UPDATE` on (`status`) only |
| `authenticated` | `inbox_admins` | `SELECT` (own row only, see RLS below) |

Row Level Security narrows the grants further (policies in the same
migration):

- Public insert is allowed only with `status = 'new'`.
- Reading, updating status, or deleting an inquiry requires the caller
  to have a row in `inbox_admins` (checked by policy with
  `auth.uid()`).
- Reading `inbox_admins` is allowed only for the caller's own row
  (`user_id = auth.uid()`).
- No role in this app can `DROP`, `ALTER`, or change the schema; schema
  changes happen only through migrations applied by the owner.
- No service-role key is used by the app, so there is no runtime role
  with elevated database privileges.

## SEC-CTL-27 — Account lifecycle and deprovisioning

- There is exactly one privileged account: the admin email
  `sayedelghanam123@gmail.com`. A database trigger in the migration
  (`private.grant_portfolio_inbox_admin()`) inserts that email's user id
  into `inbox_admins` on account creation; no other email is granted.
- Accounts are managed in the Supabase Dashboard (Auth → Users): only
  the owner can create, disable, or delete an account. Deleting the
  admin user removes the `inbox_admins` row automatically
  (`on delete cascade`).
- There are no shared privileged accounts and no staff accounts.
- **Periodic review (procedure):** the owner reviews the Auth user list
  and the `inbox_admins` table once per quarter and records the review
  below with date and reviewer. Any account that is not the admin email
  is removed immediately and the removal is recorded.

### Account review log

| Date | Reviewer | Accounts found | Action taken |
| --- | --- | --- | --- |
| — | — | No review recorded yet; first review due within the quarter after this document lands | — |

## Dashboard-only items (not code-verifiable)

- Supabase project settings: password policy, MFA/2FA enablement for
  the admin account, Site URL and redirect URLs, email sending limits.
  MFA is a Supabase project setting and cannot be verified from code;
  it is not claimed here as enabled or disabled.
- The live RLS behavior (what anonymous and authenticated callers can
  actually do) is proven by live probe, not by this document: the
  Manager holds a count-only live probe (anonymous `SELECT` denied on
  `contact_inquiries` and `inbox_admins`, 7 Dec 2026). Anonymous
  `INSERT` is not probe-verified because probing it would write a row.
