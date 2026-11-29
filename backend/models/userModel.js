const { openDatabase } = require('../config/database');

function findByEmail(email) {
  const db = openDatabase();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  db.close();
  return user;
}

function create(name, email, passwordHash, role) {
  const db = openDatabase();
  const result = db.prepare(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
  ).run(name, email, passwordHash, role);
  const user = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(result.lastInsertRowid);
  db.close();
  return user;
}

module.exports = { findByEmail, create };
