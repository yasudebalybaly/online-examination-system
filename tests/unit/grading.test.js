const { calculateScore, calculatePercentage, evaluatePass } = require('../../backend/services/gradingService');

describe('gradingService', () => {
  const questions = [
    { id:1, marks:1, correct_option:'A' },
    { id:2, marks:2, correct_option:'C' }
  ];

  test('calculates obtained and total marks', () => {
    expect(calculateScore([{question_id:1, selected_option:'A'}, {question_id:2, selected_option:'B'}], questions))
      .toEqual({ obtainedMarks:1, totalMarks:3 });
  });

  test('calculates percentage safely', () => {
    expect(calculatePercentage(2, 4)).toBe(50);
    expect(calculatePercentage(0, 0)).toBe(0);
  });

  test('evaluates pass/fail at the passing boundary', () => {
    expect(evaluatePass(2, 2)).toBe(true);
    expect(evaluatePass(1.99, 2)).toBe(false);
  });
});
