# Acceptance Criteria

| ID | Criterion |
|---|---|
| AC-001 | A valid registration creates an account and bearer token. |
| AC-002 | Invalid credentials return a 401 response. |
| AC-003 | Students cannot create examinations or questions. |
| AC-004 | Teachers cannot modify another teacher's examination. |
| AC-005 | Student examination responses omit correct answer fields. |
| AC-006 | A second attempt for the same examination returns HTTP 409. |
| AC-007 | Submitted answers produce a percentage and pass/fail status. |
| AC-008 | Test execution uses `test.sqlite`, not the development database. |
