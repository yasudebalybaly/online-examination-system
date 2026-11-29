const { isValidEmail, isValidPassword, isValidOption } = require('../../backend/utils/validators');

describe('input validation', () => {
  test('accepts a valid email and rejects malformed values', () => {
    expect(isValidEmail('student@example.com')).toBe(true);
    expect(isValidEmail('student@')).toBe(false);
  });
  test('requires passwords to contain at least eight characters', () => {
    expect(isValidPassword('Strong123')).toBe(true);
    expect(isValidPassword('short')).toBe(false);
  });
  test('accepts only MCQ option labels', () => {
    expect(isValidOption('A')).toBe(true);
    expect(['E', '', null].every(option => !isValidOption(option))).toBe(true);
  });
});
