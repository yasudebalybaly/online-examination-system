# Test Execution Report

## Official Deliverable
Deliverable 6: Test Execution and Defect Report

## Execution
- **Command:** `npm test`
- **Execution date:** 30 November 2026
- **Environment:** Local Windows development environment
- **Node test database:** `backend/database/test.sqlite`
- **Test isolation:** Jest ran with `--runInBand`

## Actual Results
- Test suites: 18 passed, 18 total
- Tests: 73 passed, 73 total
- Snapshots: 0
- Execution duration: 15.896 seconds
- Exit status: success

## Evidence
The complete raw terminal log is archived at `tests/evidence/jest-test-run.log`. This report records the summarized Jest result.

Automatic-submission error-path tests emit expected `console.error` diagnostics while exercising worker error handling. These messages are not failed tests; the recorded run completed with all 18 suites and all 73 tests passing.

## Additional Manual Browser Smoke Check
- **Date:** 29 November 2026
- **Environment:** Local application in a browser
- **Workflow checked:** A teacher registered, created an examination with course and exam key, added a question, published it and returned to the dashboard. A student registered, entered the key and opened the attempt; the exam displayed its course and creator.
- **Additional checks on 30 November 2026:** The team portrait section rendered all three supplied portraits in the requested order. A teacher deleted an examination from the dashboard; the confirmation warned that student attempts, saved answers and results would also be removed. OES links opened the landing page from login and authenticated dashboards, and the landing page's role-specific "My Dashboard" link returned to the correct account.
- **Limitations:** These were limited smoke checks, not comprehensive UI, responsive, cross-browser or security testing, and not user acceptance testing. Screenshots were not added to the project evidence folder.

## Defect Status
No defect is confirmed solely by this summary. Confirmed defects must include reproduction evidence and be recorded in `documentation/06_Defect_Management/defect-log.csv`.
