# Online Examination System

# Software Quality Engineering Final Project Report

**Course:** Software Quality Engineering
**Institution:** Sukkur IBA University
**Project Leader:** Muhammad Yasir
**Project Group:** Muhammad Yasir, Ghulam Mujtaba, and Abdul Baseer
**Repository:** `online-examination-system`
**Current branch inspected:** `docs/final-report-evidence`
**Report status:** Consolidated evidence-based project report

---

# Table of Contents

1. [Project Proposal](#1-project-proposal)
2. [Software Requirements Specification](#2-software-requirements-specification)
3. [Software Design and Implementation](#3-software-design-and-implementation)
4. [Software Quality Assurance Plan](#4-software-quality-assurance-plan)
5. [Test Plan and Test Cases](#5-test-plan-and-test-cases)
6. [Test Execution and Defect Management](#6-test-execution-and-defect-management)
7. [Software Quality Metrics](#7-software-quality-metrics)
8. [Final Product and Project Evaluation](#8-final-product-and-project-evaluation)
9. [Demonstration and Viva](#9-demonstration-and-viva)
10. [Evidence and Pending Information](#10-evidence-and-pending-information)

---

# 1. Project Proposal

## 1.1 Project Overview

The Online Examination System is a web-based application for administering multiple-choice examinations in an educational setting. The project scope is limited to MCQ examinations for two roles:

- Teachers create and manage examinations and questions.
- Students start attempts, answer questions and view their own results.

## 1.2 Problem Statement

Manual examination administration can introduce delays in question distribution, answer collection and marking. The proposed system provides a role-based web workflow and server-side automatic grading for a focused semester project.

## 1.3 Objectives

- Enable Student registration and permit API role assignment only until the unresolved Teacher-account policy is decided.
- Authenticate users and enforce role-based server authorization.
- Allow Teachers to create, edit, publish, close and manage examinations.
- Allow Students to attempt published examinations once.
- Persist answers, enforce deadlines and produce automated results.
- Maintain requirements and testing documentation for Software Quality Engineering.

## 1.4 Scope

### Included

- MCQ examinations
- Teacher and Student roles
- Registration and login
- Examination and question management
- Server-stored attempt deadlines
- Manual and automatic submission processing
- Automated grading
- Student result access
- Teacher result summaries

### Out of Scope

- AI cheating detection
- Video proctoring
- Online payments
- Essay or descriptive-answer evaluation
- Mobile applications
- Unnecessary external services

## 1.5 Target Users

| User | Intended Functions |
|---|---|
| Teacher | Create examinations, manage questions, publish or close assessments and view own examination summaries |
| Student | View available examinations, attempt one assessment, save answers and view own results |

## 1.6 Technology Stack

| Area | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express |
| Database | SQLite through better-sqlite3 |
| Authentication | bcryptjs and JWT |
| Testing | Jest and Supertest |
| Version control | Git and GitHub |

Frameworks not used include React, Angular, Vue, TypeScript, MongoDB, Firebase, Bootstrap and Tailwind CSS.

## 1.7 Team Structure

- Project Leader: Muhammad Yasir
- Group Member: Ghulam Mujtaba
- Group Member: Abdul Baseer

No individual GitHub contribution, review, commit or task ownership is claimed without existing repository or meeting evidence. The current repository records and team documentation must be used before assigning individual deliverable contributions.

## 1.8 Project Schedule

**Pending evidence:** A date-confirmed project schedule, milestone dates and approved task allocation have not been established in the available documentation. The project proposal and existing deliverable index provide deliverable structure but do not provide verified meeting or submission dates.

Reference: [Project Proposal](../01_Project_Proposal/project-proposal.md) and [Official Deliverables](../00_OFFICIAL_DELIVERABLES.md).

---

# 2. Software Requirements Specification

## 2.1 Requirements Basis

The authoritative requirement sources are:

- [Software Requirements Specification](../02_SRS/software-requirements-specification.md)
- [Functional Requirements](../02_SRS/functional-requirements.md)
- [Non-Functional Requirements](../02_SRS/non-functional-requirements.md)
- [Acceptance Criteria](../02_SRS/acceptance-criteria.md)
- [Master Requirements Traceability Matrix](../../requirements-traceability-matrix.csv)

The detailed master RTM contains:

- 42 functional requirements: FR-01 through FR-42
- 27 non-functional requirements: NFR-01 through NFR-27
- 69 requirement rows in total

The master RTM currently has:

- 13 requirements marked `EXECUTED-PASS`
- 21 requirements marked `PARTIALLY-VERIFIED`
- 35 requirements marked `PLANNED - NOT EXECUTED`

These counts are a status summary, not a calculation of requirements test coverage.

The detailed SRS summary RTM is maintained under [documentation/02_SRS/requirements-traceability-matrix.csv](../02_SRS/requirements-traceability-matrix.csv). It is a summary and must not conflict with the master RTM.

## 2.2 Functional Requirement Areas

| Area | Requirements |
|---|---|
| Registration and authentication | FR-01 to FR-08 |
| Dashboards and examination management | FR-09 to FR-18 |
| Details and question management | FR-19 to FR-25 |
| Attempts and submission | FR-26 to FR-33 |
| Grading and result storage | FR-34 to FR-38 |
| Result visibility and error handling | FR-39 to FR-42 |

## 2.3 Non-Functional Requirement Areas

The 27 non-functional requirements cover:

- Password and session security
- Authentication and role authorization
- Parameterized database access
- Result privacy
- Persistence
- Input validation
- Duplicate protection
- Performance targets
- Usability and navigation
- Modular maintainability
- Coding conventions
- Browser and viewport support

## 2.4 Actors

| Actor | Responsibilities |
|---|---|
| Visitor | Register or login |
| Teacher | Manage examinations, questions and own examination results |
| Student | View examinations, attempt examinations, save answers and view own results |
| System | Calculate results and finalize expired attempts |

## 2.5 Use Cases

Existing use-case documentation includes:

- UC-001 Registration
- UC-002 Examination management
- UC-003 Start attempt
- UC-004 Submit examination
- UC-005 View results

The design use-case document represents the additional UC-01 to UC-13 design view. There is no claim that existing UC-001 to UC-005 documents are a complete substitute for an instructor-approved UC-01 to UC-13 set. See [Use Cases](../02_SRS/use-cases.md) and [Use-Case Diagram](../03_System_Design/use-case-diagram.md).

## 2.6 Acceptance Criteria

Representative acceptance criteria include:

- Valid registration creates an account and bearer token.
- Invalid credentials return HTTP 401.
- Students cannot create examinations or questions.
- Teachers cannot modify another Teacher's examinations.
- Student responses omit correct-answer fields.
- Duplicate attempt starts return HTTP 409.
- Submitted answers produce percentage and pass/fail status.
- Tests use a separate test database.

Complete acceptance criteria remain in [acceptance-criteria.md](../02_SRS/acceptance-criteria.md).

## 2.7 Requirements Traceability

The master RTM is the root [requirements-traceability-matrix.csv](../../requirements-traceability-matrix.csv). Verification states are:

- `EXECUTED-PASS`
- `PARTIALLY-VERIFIED`
- `PLANNED - NOT EXECUTED`

Current detailed coverage must be derived from the master RTM and actual test assertions. Requirements coverage was not calculated as a percentage because a defensible 69-row numerator/denominator report was not available in the evidence record.

Reference: [Requirements Test Coverage Review](../02_SRS/requirements-test-coverage-review.md).

---

# 3. Software Design and Implementation

## 3.1 Architecture

The application uses a modular three-layer client-server architecture:

```text
Presentation: HTML, CSS and Vanilla JavaScript
Application: Express routes, controllers, middleware and services
Data: SQLite with parameterized SQL and foreign-key enforcement
```

The design is explained in [System Architecture](../03_System_Design/system-architecture.md).

## 3.2 Backend Structure

Main modules include:

- `backend/app.js`: Express application configuration
- `backend/server.js`: startup, database initialization and attempt worker lifecycle
- `backend/routes/`: HTTP endpoint mapping
- `backend/controllers/`: request coordination
- `backend/services/`: authentication, examination, grading and submission logic
- `backend/models/`: SQLite data access
- `backend/middleware/`: authentication, role checks and centralized errors
- `backend/utils/`: validators and response handling

## 3.3 Frontend Structure

The frontend includes:

- Landing page
- Login and registration
- Teacher dashboard
- Student dashboard
- Examination creation and editing
- Question management
- Examination attempt
- Student result
- Teacher examination result summary
- Profile

Styling is separated into shared, authentication, dashboard, examination and responsive CSS files.

## 3.4 Database Design

Database design documents use:

- Users
- Examinations
- Questions
- Options
- Attempts
- Answers
- Results

The actual implementation currently maintains the core attempt, answer and result tables with parameterized SQLite access. Important implemented rules include:

- Unique user email
- Unique student/examination attempt
- Unique attempt/question answer
- Unique attempt/result constraint in schema and migration support
- Foreign-key enforcement
- Server-stored `due_end_time`

The detailed design documents include a separate Options entity, but the current implementation uses fixed `option_a` through `option_d` columns. This is consistent with the existing MCQ scope only for four-option questions and should not be described as implemented 2–6-option support.

Detailed design: [Database Design](../03_System_Design/database-design.md) and [ER Diagram](../03_System_Design/database-er-diagram.md).

## 3.5 Main Workflows

### Registration and Login

- Registration validates basic input and stores bcrypt password hashes.
- Login validates credentials and returns a JWT and public user fields.
- Protected routes require authentication.
- Teacher and Student routes enforce role authorization.

### Examination Lifecycle

- A Teacher creates an examination.
- Questions are added in Draft state.
- Publishing requires at least one question and passing marks within total marks.
- A Published examination can be closed.
- A Student can start only when the examination is Published and available.

### Attempt and Submission

- A server start time and due time are stored.
- The frontend counts down using the server-provided deadline.
- Answers can be saved and restored through API endpoints.
- Manual submission and automatic timeout finalization use a shared transaction-backed submission service.
- The submission transaction updates the attempt, stores answers and inserts one result.

## 3.6 GitHub and Version Control

The repository has a configured remote under the `online-examination-system` project name. The inspected branch is `docs/final-report-evidence`.

GitHub preparation includes issue templates and a pull-request template. The group collaboration strategy defines:

- `main`, `develop`, feature, fix, documentation and test branches
- Commit conventions
- Pull requests
- Peer code review
- Issue tracking
- Conflict resolution

Muhammad Yasir's final integration contribution is documented in merged PR #3. Individual contributions from Ghulam Mujtaba and Abdul Baseer, and their respective reviews, remain pending evidence.

Reference: [Git Collaboration Strategy](../03_System_Design/git-collaboration-strategy.md).

## 3.7 Important Design Decisions

- SQLite is suitable for the semester project and requires no separate database server.
- Passwords are stored as adaptive salted hashes.
- Server authorization is required and frontend hiding is not security control.
- Duplicate attempts use database constraints.
- Server due time is authoritative for deadlines.
- Timeout processing is implemented in a server worker.
- One result per attempt is enforced by a database constraint where migration compatibility permits it.
- Teacher account creation remains an unresolved policy decision. The current public registration API may assign the Teacher role; this has not been approved as the final Teacher-account process.

---

# 4. Software Quality Assurance Plan

## 4.1 Quality Objectives

- Prevent unauthorized role actions.
- Preserve attempt and result integrity.
- Ensure repeatable tests.
- Maintain requirements traceability.
- Keep implementation aligned with the documented scope.

## 4.2 Quality Attributes

- Security
- Correctness
- Reliability
- Maintainability
- Usability
- Testability

## 4.3 Quality Practices

- Modular route/controller/model/service structure
- Parameterized SQL
- Centralized error handling
- JWT authentication and role middleware
- Separate test SQLite database
- Unit, integration and system test directories
- Requirements traceability
- Defect process and review checklists

## 4.4 Code Review Approach

Code review should use the pull-request template and verify:

- Scope
- SQL parameterization
- Authentication
- Role authorization
- Data integrity
- Test evidence
- Documentation updates
- No secrets or database files

Yasir's PR #3 was merged into main. Additional teammate pull requests and independent peer-review records remain pending.

## 4.5 Risk and Mitigation

| Risk | Mitigation | Evidence Status |
|---|---|---|
| Incorrect grading | Unit and workflow tests | Partially tested |
| Unauthorized role access | Middleware and integration tests | Partially tested |
| Duplicate attempts/submissions | Unique constraints and transaction checks | Tested for selected cases |
| Test database damage | Separate test database and setup cleanup | Implemented |
| Deadline bypass | Server due time and submission tolerance | Implemented and tested |
| Browser answer loss | Answer persistence API | Implemented and tested |
| Automatic finalization failure | Transaction rollback and worker error handling | Tested for selected rollback cases |

## 4.6 Testing Responsibilities

Testing responsibility records are not supported by GitHub usernames or meeting evidence. Final team assignments should be recorded in [team/contribution-record.csv](../team/contribution-record.csv) after evidence is available.

---

# 5. Test Plan and Test Cases

## 5.1 Testing Levels

| Level | Purpose | Evidence |
|---|---|---|
| Unit | Grading, validation and authentication primitives | Jest unit tests |
| Integration | API and database behavior | Supertest integration tests |
| System | Teacher-to-student workflow | Jest system test |
| User acceptance | Core browser workflows | Not yet evidenced |
| Browser/cross-browser | UI responsiveness and navigation | Not yet tested |

## 5.2 Positive and Negative Testing

Existing test coverage includes:

- Valid registration
- Invalid login
- Teacher-only examination creation
- Invalid question option
- Published and draft lifecycle behavior
- Duplicate attempt and duplicate submission
- Before/deadline/beyond-tolerance submission
- Cross-student result denial
- Answer save/update and restore
- Automatic expired-attempt processing
- Transaction rollback

## 5.3 Equivalence Partitioning

Equivalence partitioning coverage is designed for:

- Email validity
- Password length and composition
- Role values
- MCQ option labels
- Positive duration
- Passing marks

The complete technique documents are in [Equivalence Partitioning](../05_Testing/equivalence-partitioning.md).

## 5.4 Boundary Value Analysis

Boundary areas include:

- Password length
- Duration zero, one and upper limits
- Passing marks boundaries
- 10-second submission tolerance
- Percentage 0 and 100
- Duplicate submission

The complete boundary document is [Boundary Value Analysis](../05_Testing/boundary-value-analysis.md).

## 5.5 Test Environment

- Node.js
- Jest
- Supertest
- SQLite test database
- `--runInBand`
- Separate test database setup

## 5.6 Test Artifacts

Test sources are organized under `tests/unit`, `tests/integration`, `tests/system` and `tests/fixtures`.

Representative test source categories include:

- Authentication
- Examination lifecycle
- Question lifecycle
- Answer persistence
- Deadlines
- Automatic submission
- Transaction rollback
- Result access
- Cross-student access
- Grading

---

# 6. Test Execution and Defect Management

## 6.1 Latest Recorded Test Execution

The existing test execution report records:

| Measure | Recorded Result |
|---|---|
| Test suites | 14 passed, 0 failed |
| Tests | 58 passed, 0 failed |
| Snapshots | 0 |
| Duration | 12.324 seconds |
| Execution date | 29 November 2026 |
| Environment | Local Windows development environment |
| Test database | `backend/database/test.sqlite` |
| Runner | Jest with `--runInBand` |

Evidence: [Test Execution Report](../../tests/evidence/test-execution-report.md) and the complete raw [Jest terminal log](../../tests/evidence/jest-test-run.log).

The terminal log includes expected/error-handling `console.error` messages emitted by automatic-submission tests. These messages are intentional worker error-handling coverage and do not indicate failed tests. The actual Jest result was all 14 suites and all 58 tests passing with a successful exit status.

## 6.2 Passed and Failed Tests

- Latest recorded run: 14 suites passed.
- Latest recorded run: 58 tests passed.
- Latest recorded run: 0 failed tests.
- Browser-based UI test coverage: **Not executed**.
- User acceptance testing: **Pending evidence**.

## 6.3 Defect Management

The defect log contains no confirmed defect records. This does not prove that no defects exist; it means no reproduced, confirmed defect records were available.

Reference: [Defect Log](../06_Defect_Management/defect-log.csv) and [Defect Management Process](../06_Defect_Management/defect-management-process.md).

## 6.4 Fixes and Retesting

- JWT fallback configuration was corrected and invalid/missing-secret tests were added.
- Server-side deadlines and automatic worker finalization were implemented.
- Atomic submission was implemented with transaction rollback tests.
- Answer persistence and restoration were implemented.
- Cross-student result access and lifecycle tests were added.
- Confirmed defect retest evidence: **Pending evidence**.

No defect count or fix success percentage is invented.

## 6.5 Known Unresolved Issues

- Complete browser and cross-browser testing is pending.
- SRS FR-41 teacher result summary behavior has not been marked as executed in the master RTM.
- Some result/answer metadata requirements need additional assertions.
- Public or controlled Teacher registration remains unresolved under A-01.
- Logout is client-side token removal and is not a server-side session invalidation mechanism.
- Submission records do not currently store separate Manual/Automatic submission-type metadata.
- The README still contains older Git-status wording and a Deliverable 3 “in progress” status that should be reconciled with the current branch and implementation.
- Complete UAT and manual acceptance evidence is pending.

---

# 7. Software Quality Metrics

## 7.1 Test Pass Rate

Formula:

```text
Test Pass Rate = (Passed tests / Executed tests) × 100
```

Calculation:

```text
58 / 58 × 100 = 100%
```

Status: Measured baseline.

This metric applies only to the recorded Jest run and does not prove complete SRS or UAT coverage.

## 7.2 Requirements Test Coverage

Formula:

```text
Requirements Test Coverage =
(Requirements with adequate executed test evidence / 69) × 100
```

Status: **Not measured**.

Reason: the existing coverage review and master RTM do not provide a defensible tested-requirements numerator and limitations must be reviewed first.

Do not interpret test count as requirements coverage.

## 7.3 Defect Retest Success Rate

Formula:

```text
Defects passing retest / Defects submitted for retest × 100
```

Status: **Not applicable** because no confirmed defect was submitted for retesting.

## 7.4 Defect Density

Formula:

```text
Confirmed defects / documented code size
```

Status: **Not measured**.

No confirmed defect count or approved code-size denominator is available.

## 7.5 Interpretation

- The 100% pass rate is evidence for the 58 executed automated tests only.
- It does not imply full requirements or browser compliance.
- Requirements coverage remains pending.
- Defect metrics remain unavailable until confirmed defects and verified code measurements exist.

Reference: [Quality Metrics](../07_Quality_Metrics/quality-metrics.md), [Metrics Data](../07_Quality_Metrics/metrics-data.csv) and [Metrics Analysis](../07_Quality_Metrics/metrics-analysis.md).

---

# 8. Final Product and Project Evaluation

## 8.1 Implemented Functionality

Implemented or partially implemented areas include:

| Feature | Status |
|---|---|
| Student and Teacher registration API | Implemented; complete policy-dependent behavior needs verification |
| Login and JWT authentication | Implemented and selected tests executed |
| Role middleware | Implemented and selected tests executed |
| Examination creation | Implemented and tested for valid and Student-denied paths |
| Draft, Published and Closed transitions | Implemented for selected workflows |
| Examination editing | Implemented for Draft examinations |
| MCQ question creation | Implemented and partially tested |
| Question editing/deletion | Implemented; persistence assertions exist |
| Server deadline storage | Implemented and tested |
| Answer save/update API | Implemented and tested |
| Answer restoration API | Implemented and tested |
| Manual atomic submission | Implemented and tested |
| Automatic timeout finalization | Implemented and tested for selected database scenarios |
| Cross-student result protection | Implemented and tested |
| Teacher result summary API | Implemented and partially documented |
| Teacher result frontend | Implemented without browser verification |

## 8.2 Installation and Execution

Requirements:

- Node.js 18 or newer
- npm

Setup:

1. Run `npm install`.
2. Copy `.env.example` to `.env`.
3. Configure `JWT_SECRET`.
4. Configure database paths and optional seed variables.
5. Run `npm run seed` only after environment review.
6. Run `npm start`.
7. Open the configured local server URL.

Test commands:

```text
npm test
npm run test:unit
npm run test:integration
npm run test:system
npm run test:coverage
```

Do not commit `.env`, real JWT secrets or SQLite database files.

## 8.3 Current Limitations

- Browser UI testing is pending.
- UAT is not evidenced.
- The raw Jest terminal log is archived at tests/evidence/jest-test-run.log.
- Six application screenshots are available. Additional workflow screenshots and demonstration recordings remain pending.
- Requirements coverage percentage is pending.
- Defect density is not measured.
- Teacher account creation policy remains unresolved.
- Server logout does not revoke already issued JWTs.
- Several SRS requirements remain partially verified or not executed.

## 8.4 Individual Contributions

**Partially verified.** Muhammad Yasir final integration checklist and test evidence were submitted through merged PR #3. Ghulam Mujtaba manual-testing evidence and Abdul Baseer requirements-review evidence remain pending. No unsupported claims are made about their contributions or meeting assignments.

Team:

- Muhammad Yasir
- Ghulam Mujtaba
- Abdul Baseer

## 8.5 Future Improvements

- Complete browser and responsive testing.
- Add server-side session revocation or secure session handling.
- Complete UAT evidence.
- Finish remaining SRS requirement tests.
- Add password-reset and audit capabilities if approved.
- Add item analysis and analytics.
- Improve deployment configuration.
- Add mixed MCQ/options support if the scope is formally expanded.

---

# 9. Demonstration and Viva

## 9.1 Demonstration Workflow

1. Introduce the project and team.
2. Explain the three-layer architecture.
3. Demonstrate Teacher login and dashboard.
4. Create a Draft examination.
5. Add and edit MCQ questions.
6. Publish and close an examination.
7. Demonstrate Student login and published-examination access.
8. Start an attempt and save answers.
9. Refresh the page and demonstrate answer restoration.
10. Submit and show server-confirmed result.
11. Demonstrate duplicate-attempt or duplicate-submission protection.
12. Explain automatic timeout processing.
13. Run the automated Jest suite.
14. Explain 100% test-pass metric and its limitations.

## 9.2 Features to Demonstrate

- Role separation
- Server deadlines
- Answer persistence
- Atomic submission
- Automatic timeout processing
- Cross-student result protection
- Teacher ownership
- Question and examination lifecycle
- Result generation

Do not claim browser-based behavior as evidenced if the demonstration is not performed and recorded.

## 9.3 Testing Demonstration

- Explain unit, integration and system test levels.
- Demonstrate `npm test`.
- Reference the recorded 14-suite and 58-test result.
- Explain the separate test database.
- Explain transaction rollback tests and duplicate-finalization tests.
- Explain that browser UAT remains pending.

## 9.4 Defect Handling Explanation

- No confirmed defect log records are currently available.
- Explain the defect process without presenting fictitious defects.
- Distinguish a defect identified in review from a confirmed reproduced defect.

## 9.5 Suggested Viva Topics

- Three-layer architecture
- JWT authentication
- Password hashing
- SQLite foreign keys and uniqueness
- Server-stored deadlines
- 10-second submission tolerance
- Atomic transactions
- Automatic worker lifecycle
- Role-based authorization
- Cross-student access protection
- Requirements traceability
- Test pass rate versus requirements coverage
- Limitations and future work

---

# 10. Evidence and Pending Information

## 10.1 Evidence Available

- Detailed SRS and requirements documentation
- Master and summary Requirements Traceability Matrix (RTM)
- Test execution report: `tests/evidence/test-execution-report.md`
- Raw Jest execution log: `tests/evidence/jest-test-run.log`
- Test coverage screenshot: `tests/evidence/coverage-report.PNG`
- Test evidence README: `tests/evidence/README.md`
- Jest unit, integration and system test source files
- Quality metrics documentation and supporting data
- Defect management process and defect log
- System design and database documentation
- Existing application source code and frontend
- Six application screenshots:
  - `documentation/09_Final_Demonstration/screenshots/homepage.png`
  - `documentation/09_Final_Demonstration/screenshots/login.png`
  - `documentation/09_Final_Demonstration/screenshots/03-teacher-dashboard.png`
  - `documentation/09_Final_Demonstration/screenshots/04-create-exam.png`
  - `documentation/09_Final_Demonstration/screenshots/05-manage-questions.png`
  - `documentation/09_Final_Demonstration/screenshots/06-student-dashboard.png`
- Local Git repository and configured remote metadata

## 10.2 Evidence Still Required

| Evidence | Status |
|---|---|
| Raw Jest terminal log | Available |
| Test coverage screenshot | Available |
| Application screenshots | Partially available: six screenshots captured; remaining workflow screenshots are pending |
| Teacher workflow recording | Pending |
| Student workflow recording | Pending |
| Exam attempt, saved-answer restoration and result screenshots | Pending |
| Automatic timeout demonstration evidence | Pending |
| Individual contribution evidence | Partially available: Yasir PR #3 merged; Mujtaba and Baseer contributions pending |
| GitHub commit, issue and PR review evidence | Partially available: Yasir PR #3 merged; teammate PRs and independent reviews pending |
| Meeting minutes and verified project schedule | Pending |
| Confirmed defect evidence | No confirmed defect records currently available |
| Defect fix and retest evidence | Pending |
| Requirements coverage recalculation | Pending |
| UAT approval and attendance | Pending |
| Viva date, examiner and questions | Pending |

## 10.3 Consolidated Report References

- [Official Deliverable Map](../00_OFFICIAL_DELIVERABLES.md)
- [Project Proposal](../01_Project_Proposal/project-proposal.md)
- [SRS](../02_SRS/software-requirements-specification.md)
- [Functional Requirements](../02_SRS/functional-requirements.md)
- [Non-Functional Requirements](../02_SRS/non-functional-requirements.md)
- [Master RTM](../../requirements-traceability-matrix.csv)
- [Test Plan](../05_Testing/test-plan.md)
- [Test Cases](../05_Testing/test-cases.csv)
- [Test Execution Report](../../tests/evidence/test-execution-report.md)
- [Quality Metrics](../07_Quality_Metrics/quality-metrics.md)
- [Final Report Limitations](limitations.md)
- [Future Enhancements](future-enhancements.md)
- [Demonstration and Viva Plan](../09_Final_Demonstration/demonstration-viva-plan.md)

---

**End of Consolidated Final Project Report**
