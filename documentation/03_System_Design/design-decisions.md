# Design Decisions and Open Assumptions

## Approved or Proposed Decisions

### Modular Client-Server Architecture
A modular client-server architecture separates browser presentation, HTTP/application logic and SQLite persistence. It supports team work and testing while matching the proposed technology stack.

### SQLite
SQLite is suitable for a semester-scale application because it requires no separate database server, stores local project data in one file and supports transactions and foreign keys. A production deployment with high concurrent writes may require a different database.

### Password Hashing
Passwords must be stored using salted password hashing. Plain-text passwords are never accepted for storage or logged as secrets.

### Server-Side Authorization
Authentication and role checks must occur on the server. Browser-hidden controls are not a security boundary.

### Duplicate Attempts
The database must enforce `UNIQUE(examination_id, student_id)` on attempts. Application checks improve feedback but do not replace the database constraint.

### Server-Authoritative Examination Timing
An attempt stores `started_at` and `due_end_time` server-side. The browser timer is only a user interface indicator; submission eligibility and finalization use the server timestamp.

### Automatic Submission
A scheduled/background process must repeatedly find in-progress attempts whose `due_end_time` is at or before the current server time. It should atomically set the attempt status and generate the result. If it is interrupted, rerunning the process must detect a status/result state and not create duplicate results.

### Finalizing Expired Attempts Safely
1. Worker obtains expired attempts in a transaction.
2. It checks that status is still `InProgress`.
3. It changes status to `Submitted` or `Expired` and stores `submitted_at`.
4. It calculates and inserts one result with a unique `attempt_id`.
5. The unique result constraint prevents duplicate finalization.
6. The worker should reschedule only failed transactions.

The process design addresses the timeout requirement referenced in the task. The workspace SRS does not yet show FR-31 or timeout mechanics, so final approval is required.

## Open Assumption A-01
**Teacher account creation is unresolved.** The SRS open assumption asks whether Teacher accounts can be created through public registration or require an invitation code. This design does not silently finalize it.

Teacher account options:
- Public self-registration with role selection.
- Public registration with administrator or invitation approval.
- Invitation code or pre-provisioned controlled account.
- Existing seed account plus later account management.

The project scope includes no Administrator role. If the team and instructor approve invitations, their issuance authority must be defined without adding a new role.

## Other Unresolved Assumptions
- The master RTM now identifies FR-01–FR-42 and NFR-01–NFR-27. The 17-test suite does not verify every requirement.
- The exact option-count range and 2–6 option limit must be reconciled with the approved SRS.
- The meaning of a closed examination and whether it remains visible must be confirmed.
- Browser timeout warning and server timeout behavior must be accepted by the project group.
- The current role labels in the design use Teacher/Student; any case or database representation must remain consistent with the final schema.
