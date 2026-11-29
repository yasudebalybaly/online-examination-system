const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(email) {
  return typeof email === 'string' && emailPattern.test(email.trim());
}

function isValidPassword(password) {
  return typeof password === 'string' &&
    password.length >= 8 &&
    /[A-Za-z]/.test(password) &&
    /\d/.test(password);
}

function isValidOption(option) {
  return ['A', 'B', 'C', 'D'].includes(option);
}

module.exports = { isValidEmail, isValidPassword, isValidOption };
