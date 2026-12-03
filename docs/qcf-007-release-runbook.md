# QCF 007 release runbook

Preview DB: root-studio-staging-db. Production DB: existing root-studio-db. Never use old preview URLs for tests; verify a fresh deployment and its effective bindings first. No production secrets in preview. Use synthetic data only.

Release gates: successful CI, fresh preview binding verification, research/consulting POST persistence, invalid input rejection, honeypot, notification failure retention, production secret scope validation through separately approved controlled test, explicit owner approval. Record commit and deployment IDs. No merge or production deployment under QCF 007.

Rollback: stop testing if bindings are uncertain; disable affected preview access or deployments if necessary. Never restore preview to production DB. For a future authorized production release, record last known-good deployment and schema compatibility; use Pages rollback to that deployment if needed, verify health and inquiry persistence, preserve all inquiry data. Do not reverse migrations destructively; prefer forward fixes and verified backups. Review historical previews for shared database exposure.

Gmail filters: Settings > See all settings > Filters and Blocked Addresses > Create a new filter. Set To to each alias and Apply the label to its matching Business label. Leave Skip Inbox, Delete, Mark as read unchecked. Test with a new independent message. research -> Business/Research; sprints -> Business/Engineering Sprints; studio -> Business/Lakay Labs; bookings -> Business/Bookings; licensing -> Business/Licensing; hello -> Business/General. All aliases use asiagrady.com.
