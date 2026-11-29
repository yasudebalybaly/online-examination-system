# Deliverable 3 Design Consistency Review

## Scope Comparison
- The design remains limited to Teacher and Student roles.
- No Administrator role or excluded service is introduced.
- MCQ examinations remain the only planned question type.

## Architecture
- Presentation, application and data responsibilities are separated.
- Authentication, authorization, examination, question, attempt and result components support the major requirements.
- Server-side grading and timeout finalization are designed.

## Database
- Seven entities are represented: Users, Examinations, Questions, Options, Attempts, Answers and Results.
- Primary and foreign keys are identified.
- User email uniqueness is defined.
- The student-examination unique attempt constraint is defined.
- The answer uniqueness and result uniqueness constraints are defined.
- The ER diagram and database design use the same entity names and relationships.

## Use Cases
- UC-01–UC-13 are represented in the design use-case diagram.
- The workspace SRS currently stops at UC-001–UC-005; the numbering gap is unresolved and is not silently finalized.

## UI
- All ten requested pages are specified.
- Ten static HTML/CSS wireframe pages and one shared stylesheet are created.
- Prototype pages contain explicit placeholder labels and no fake functionality.

## Security
- Passwords are design-required to use salted hashing.
- Server-side authentication and role authorization are specified.
- Student-facing design hides correct options.
- Parameterized SQL and foreign-key enforcement are specified.

## Remaining Open Decisions
- A-01: public Teacher registration versus controlled/invitation creation.
- Reconcile workspace SRS UC-001–UC-005 with requested UC-01–UC-13.
- Reconcile the legacy simplified FR-001–FR-010 labels with the master FR-01–FR-42 set.
- FR-31 is represented in the master RTM and is not verified by the current 17-test suite.
- Confirm final role name casing and database status values.
- Confirm server worker/deployment method for timeout finalization.
- Confirm whether closed examinations remain visible.
