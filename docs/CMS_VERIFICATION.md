# CMS verification record

Verified 2026-12-29 against the production Supabase project `onyxpublishing`.

- Auth invitation delivery succeeded after the SMTP credentials were corrected.
- The intended Auth user verified the email and signed in.
- The user has an active profile and an approved `administrator` role.
- The first administrator grant used the guarded procedure documented in `DEPLOYMENT.md`.
- No public entries or managed copy revisions were created during verification.

The remaining check is an interactive sign-in to `/admin` using the account password. The password is intentionally not recorded in this repository.
