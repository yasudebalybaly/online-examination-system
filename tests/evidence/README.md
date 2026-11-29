# Test and Quality Evidence

This directory contains supporting evidence for the Online Examination System SQE project.

## Evidence Files

| File | Description |
|---|---|
| `jest-test-run.log` | Raw output from automated Jest test execution. |
| `test-execution-report.md` | Summary of the latest automated test execution. |
| `coverage-report.PNG` | Screenshot of the test coverage report. |

## Latest Automated Test Execution

- Test suites passed: 18 of 18
- Tests passed: 73 of 73
- Tests failed: 0
- Execution time: 15.87 seconds
- Execution date: 30 November 2026

Automatic-submission error-path tests exercise worker error logging. Expected `console.error` output from these cases does not indicate a failed test.

A limited manual browser smoke check is described in `test-execution-report.md`; it is not user acceptance testing or comprehensive browser coverage.

## Browser Screenshots

The following genuine screenshots were captured from the locally running application. Dedicated synthetic QA accounts, an examination, and attempts were created through the application interface for this evidence.

| File | Captured view |
|---|---|
| `browser/01-teacher-login.png` | Teacher login page with the QA account email; no password is shown. |
| `browser/02-teacher-dashboard.png` | Teacher dashboard with the published examination. |
| `browser/03-exam-creation.png` | Examination creation form. |
| `browser/04-exam-questions.png` | Question editor with a question and answer options. |
| `browser/05-student-login.png` | Student login page with the QA account email; no password is shown. |
| `browser/06-student-dashboard.png` | Student dashboard with the published examination and exam-key entry. |
| `browser/07-exam-attempt.png` | Active examination with a selected answer saved. |
| `browser/08-exam-submission.png` | Server-confirmed result after successful examination submission. |
| `browser/09-teacher-results.png` | Teacher results summary with student scores and pass/fail statuses. |
| `browser/10-result-release.png` | Teacher score-release controls with the MCQ score category enabled. |
| `browser/11-student-results.png` | Student results page displaying the released score and status. |

These screenshots document selected application workflows only. They are not comprehensive browser test coverage or user acceptance testing. The submission and student-results screenshots show the same successfully completed examination from the submission-result and student-results views.

## Evidence Integrity

- Evidence is based on actual project execution.
- Do not include fabricated test results, coverage values, or defect records.
- Link evidence to relevant test cases and requirements wherever applicable.
- Screenshots must represent genuine application or tool output.
