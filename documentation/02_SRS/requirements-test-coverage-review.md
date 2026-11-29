# Requirements Test Coverage Review

## Source of Truth
The master RTM is `requirements-traceability-matrix.csv`. It contains 42 functional requirements (FR-01–FR-42) and 27 non-functional requirements (NFR-01–NFR-27). `documentation/02_SRS/requirements-traceability-matrix.csv` is a summary and must not conflict with the master status.

## Requirements Fully Verified
The following requirements are adequately verified by an executed passing assertion:

- **FR-17** — Published-examination visibility/status behavior.
- **FR-26** — No earlier attempt plus duplicate attempt start prevention.
- **FR-29** — Server-stored deadline calculation and storage.
- **FR-31** — Expired attempts are automatically finalized once, including saved answers.
- **FR-32** — Duplicate attempt and duplicate submission prevention.
- **FR-34** — Manual and automatic answer comparison.
- **FR-35** — Obtained-mark calculation.
- **FR-37** — Pass/fail boundary evaluation.
- **FR-40** — Cross-student result access prevention.
- **FR-16** — Published examination closing.
- **FR-23** — Question editing in a draft examination.
- **FR-24** — Question deletion in a draft examination.
- **NFR-04** — Cross-student result access prevention.

## Requirements Partially Verified
- **FR-01:** Student registration success and role/token response, not complete registration validation.
- **FR-03:** Valid registration path only.
- **FR-04:** Successful login, not dashboard opening.
- **FR-07:** Password minimum length and bcrypt verification, not the complete letter/digit policy or salted database storage.
- **FR-08:** Teacher/Student behavior is tested for examination creation only.
- **FR-11:** Valid examination creation, not complete examination form behavior.
- **FR-12:** Valid examination values, not title/duration/passing validation boundaries.
- **FR-13:** Draft examination edit behavior is tested, but complete boundary validation and ownership combinations need more coverage.
- **FR-20:** Authenticated Teacher can add one valid MCQ.
- **FR-21:** Invalid correct option is rejected.
- **FR-25:** One invalid question condition is tested.
- **FR-27:** Questions/options are returned, but remaining time is not tested.
- **FR-28:** One answer submission is tested, but selection changes are not.
- **FR-27:** Server-returned questions and saved answers are tested; browser countdown presentation is not automated.
- **FR-28:** Persisted answer save/update is tested through the API.
- **FR-36:** Percentage calculation is tested at exact values, but rounding to two decimal places is not tested.
- **FR-38:** Submission response/result generation is tested, but every stored answer and submission metadata field is not asserted.
- **FR-39:** The workflow result response is tested, not the complete Student result listing.
- **NFR-01:** Bcrypt behavior is tested, not database-only storage.
- **NFR-02:** One unauthenticated result endpoint is tested, not every protected route.
- **NFR-03:** One Student role restriction is tested, not the complete role matrix.
- **NFR-10:** Several validation helpers reject malformed values, not all forms/endpoints.
- **NFR-11:** Repeated attempt start is tested at application level, not database duplicate-submission enforcement.

## Requirements Not Yet Verified
The following requirement IDs are **PLANNED - NOT EXECUTED** or otherwise lack an adequate executed assertion:

- **FR-02, FR-05, FR-06, FR-09, FR-10, FR-14, FR-15, FR-18, FR-19, FR-22, FR-30, FR-33, FR-41, FR-42**
- **NFR-05, NFR-06, NFR-07, NFR-08, NFR-09, NFR-12, NFR-13, NFR-14, NFR-15, NFR-16, NFR-17, NFR-18, NFR-19, NFR-20, NFR-21, NFR-22, NFR-23, NFR-24, NFR-25, NFR-26, NFR-27**

## Test Coverage Gaps
- `tests/integration/question.integration.test.js` has the description "adds an MCQ and does not expose it to unauthenticated users", but it sends the request with a Teacher bearer token. It does not make an unauthenticated request; unauthenticated question access is not tested.
- Cross-student result access is now tested with two Students.
- Duplicate attempt and duplicate submission are tested; concurrent manual-versus-worker stress remains limited.
- Automatic timeout finalization is tested with saved database answers and repeated finalization.
- Teacher result summaries include ownership tests.
- Exact database constraints and parameterized-query behavior are not assertion-tested.
- Browser, responsive-layout and cross-browser requirements are not covered by the Jest suite.

## Limitations of the 73-Test Suite
The latest suite executes 73 passing tests across unit, integration and system levels. It verifies many service, API and lifecycle behaviors, but it does not execute the complete acceptance criteria or all 69 requirement IDs. Passing 73 tests does not establish full requirements coverage.

The frontend API client also has unit tests for the local-file origin error and unexpected non-JSON server responses. These tests improve API error reporting but do not constitute browser-based acceptance testing.

The current implementation also has integration tests for true/false and fill-in-the-blank questions, teacher-marked subjective answers, result release controls and related grading behavior. These are implementation extensions and are not mapped to approved RTM requirement IDs; they do not increase the measured SRS coverage.

## Recommended Additional Tests
- Add unauthenticated and cross-role question endpoint tests.
- Expand concurrent manual-versus-automatic finalization stress tests and assert exactly one persisted result.
- Add browser Teacher dashboard and full role/ownership workflow tests.
- Test all published/draft/closed examination lifecycle transitions.
- Test every invalid question and examination boundary.
- Expand deadline-boundary tests around the SRS tolerance and late submissions.
- Test result persistence and submission metadata.
- Add database constraint, parameterized-query, restart-persistence and password-storage checks.
- Add browser smoke tests for navigation and responsive layouts if these requirements are formally in scope.
