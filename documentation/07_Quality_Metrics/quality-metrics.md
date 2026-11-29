# Quality Metrics

## Test Pass Rate
**Formula:** (Passed test cases / Executed test cases) × 100
**Baseline result:** 73 passed / 73 executed × 100 = 100%.
**Measurement date:** 30 November 2026
**Evidence:** `tests/evidence/test-execution-report.md` and `tests/evidence/jest-test-run.log`
**Execution:** 18 suites and 73 tests passed. Automatic-submission error-path tests emit expected `console.error` diagnostics; these do not indicate failed tests.

## Requirements Test Coverage
**Formula:** (Requirements with at least one executed test / Total requirements) × 100
**Status:** Pending/not yet measured until coverage is recalculated across all 69 master RTM requirement rows and actual test evidence.
**Do not calculate:** A percentage using only the simplified requirement set or test count.

## Defect Retest Success Rate
**Formula:** (Defects passing retest / Defects submitted for retest) × 100
**Status:** Not applicable to this baseline because no defect has been submitted for retest. Do not report a success percentage of 0 or 100 until a numerator and denominator exist.

## Defect Density
**Formula:** Confirmed defects / Meaningful code size
Only calculate if a consistent code-size measure, such as physical lines of source code, is available and documented. The denominator and defect count must be recorded for both numerator and denominator.
