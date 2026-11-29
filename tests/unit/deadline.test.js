const {
  calculateAttemptDeadline,
  isSubmissionWithinTolerance,
  isAutomaticSubmissionDue,
  LATE_SUBMISSION_TOLERANCE_MS
} = require('../../backend/services/examService');

describe('server examination deadlines', () => {
  test('calculates deadline from start time and whole examination duration', () => {
    expect(calculateAttemptDeadline('2026-11-29T10:00:00.000Z', 30))
      .toBe('2026-11-29T10:30:00.000Z');
  });

  test('accepts submission before the deadline', () => {
    const due = '2026-11-29T10:30:00.000Z';
    expect(isSubmissionWithinTolerance(due, Date.parse('2026-11-29T10:29:59.999Z'))).toBe(true);
  });

  test('accepts submission exactly at the permitted 10-second boundary', () => {
    const due = '2026-11-29T10:30:00.000Z';
    expect(isSubmissionWithinTolerance(
      due,
      Date.parse(due) + LATE_SUBMISSION_TOLERANCE_MS
    )).toBe(true);
  });

  test('rejects submission after the permitted 10-second boundary', () => {
    const due = '2026-11-29T10:30:00.000Z';
    expect(isSubmissionWithinTolerance(
      due,
      Date.parse(due) + LATE_SUBMISSION_TOLERANCE_MS + 1
    )).toBe(false);
  });

  test('rejects invalid or missing deadlines', () => {
    expect(isSubmissionWithinTolerance(null, Date.now())).toBe(false);
    expect(isSubmissionWithinTolerance('not-a-date', Date.now())).toBe(false);
  });

  test('automatic submission is not due at the 10-second manual boundary', () => {
    const due = '2026-11-29T10:30:00.000Z';
    expect(isAutomaticSubmissionDue(
      due,
      Date.parse(due) + LATE_SUBMISSION_TOLERANCE_MS
    )).toBe(false);
  });

  test('automatic submission is due after the 10-second manual boundary', () => {
    const due = '2026-11-29T10:30:00.000Z';
    expect(isAutomaticSubmissionDue(
      due,
      Date.parse(due) + LATE_SUBMISSION_TOLERANCE_MS + 1
    )).toBe(true);
  });
});
