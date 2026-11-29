# Quality Metrics

## Test Pass Rate
**Formula:** (Passed test cases / Executed test cases) × 100
**Baseline result:** 17 passed / 17 executed × 100 = 100%.
**Measurement date:** 2026-11-29
**Evidence:** `tests/evidence/test-execution-report.md`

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
