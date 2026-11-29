# Test Plan

## Objective
Verify functional behavior, authorization, grading and duplicate-submission prevention.

## Test Levels
- Unit: grading and validation.
- Integration: authentication, examinations, questions and results.
- System: complete teacher-to-student workflow.
- User acceptance: representative browser scenarios.

## Environment
Node.js, Jest, Supertest and a separate SQLite test database.

## Entry and Exit
Entry: build available and test database initialized.
Exit: planned cases executed; failures recorded and retested.
