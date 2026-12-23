# Phase 7 · Editorial and conversion operations

## Implemented locally

- Administrators can review public-content entry queues and feature applications.
- Administrators can view notification/outbox counts, failed jobs, dead-letter jobs and retry eligibility.
- Administrators can retry failed or dead-letter notifications through a server action and audited database function.
- Project managers and content editors can obtain an operational queue summary without private lead or applicant text.
- Existing lead/referral reports, pipeline export and editorial history remain scoped to their permitted roles.

## Review procedure

1. Open `/admin` with an approved active administrator.
2. Review pending applications and draft/review entries.
3. Review the operations queue.
4. Investigate failed or dead-letter jobs before retrying.
5. Use the retry action only for a job whose underlying provider or data issue is resolved.
6. Preserve the audit record and do not expose private enquiry, manuscript or applicant content in reports.

## External work still required

- Configure a real email worker or notification provider.
- Configure a durable scheduler and retry/alert process.
- Configure monitoring and alert ownership.
- Verify live Supabase Auth and RLS.
- Review real staging data before export or notification delivery.

No live email, outreach, social campaign or paid campaign is authorized by this implementation.
