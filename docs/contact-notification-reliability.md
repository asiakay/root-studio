# Contact notification reliability — proposed, not deployed

## Staging gate
Preview and production currently share D1. Never submit synthetic inquiries to that preview. Use a separate D1 with only the two existing migrations, synthetic records, no production secrets, and a local Wrangler Pages runtime or a separately authorized protected staging project. Verify binding IDs differ before any write. Production secret presence is not proof of validity.

## Transactional outbox
In a future additive migration, create notification_outbox with id, inquiry_id FK, recipient, state (pending/leased/accepted/delivered/dead), attempt_count, next_attempt_at, lease_until, provider_message_id, last_error_code, created_at, updated_at; unique inquiry_id + notification kind. Persist inquiry and outbox atomically using D1 batch with a stable application-generated inquiry identifier (or transaction-safe insert trigger for legacy IDs). Do not log customer payloads or credentials. A scheduled Worker claims due rows using conditional updates and bounded leases, sends through Resend using a stable idempotency key, records provider acceptance, and retries transient failures with exponential backoff and jitter. Stop permanent failures and alert an operator. Reconcile ambiguous outcomes before retrying beyond provider idempotency retention. Verify signed delivery webhooks and deduplicate event IDs before marking delivered; acceptance is not delivery. Provide a private dead-letter review and manual replay with audit trail. Limit retries and retain only necessary metadata. No new cloud resources or migration are part of this design.

## Acceptance
Test concurrent claims, crash after send, 429/5xx, permanent rejection, missing key, webhook replay, invalid signatures, and operator replay. Keep all tests isolated from production and never send synthetic customer data to real clients.
