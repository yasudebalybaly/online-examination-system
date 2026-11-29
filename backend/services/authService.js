const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
const { isValidEmail, isValidPassword } = require('../utils/validators');

function requireJwtSecret() {
  if (typeof process.env.JWT_SECRET !== 'string' || process.env.JWT_SECRET.trim() === '') {
    throw Object.assign(new Error('Server JWT configuration is missing'), { statusCode: 500 });
  }
  return process.env.JWT_SECRET;
}

async function register({ name, email, password, role = 'student' }) {
  if (!name || !isValidEmail(email) || !isValidPassword(password)) {
    throw Object.assign(new Error('Name, valid email and a password of at least 8 characters containing a letter and digit are required'), { statusCode: 400 });
  }
  if (!['student', 'teacher'].includes(role)) {
    throw Object.assign(new Error('Invalid role'), { statusCode: 400 });
  }
  if (userModel.findByEmail(email.trim().toLowerCase())) {
    throw Object.assign(new Error('Email is already registered'), { statusCode: 409 });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = userModel.create(name.trim(), email.trim().toLowerCase(), passwordHash, role);
  return createSession(user);
}

async function login(email, password) {
  const user = userModel.findByEmail(String(email || '').trim().toLowerCase());
  if (!user || !(await bcrypt.compare(password || '', user.password_hash))) {
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }
  return createSession(user);
}

function createSession(user) {
  const jwtSecret = requireJwtSecret();
  const token = jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    jwtSecret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}

module.exports = { register, login, createSession, requireJwtSecret };
