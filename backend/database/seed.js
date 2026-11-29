require('dotenv').config();
const bcrypt = require('bcryptjs');
const { openDatabase, initializeDatabase } = require('../config/database');

const db = initializeDatabase(openDatabase());
const count = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;

if (count === 0) {
  const insertUser = db.prepare(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
  );
  const teacherPassword = process.env.SEED_TEACHER_PASSWORD;
  const studentPassword = process.env.SEED_STUDENT_PASSWORD;
  if (!teacherPassword || !studentPassword) {
    db.close();
    throw new Error('Set SEED_TEACHER_PASSWORD and SEED_STUDENT_PASSWORD before seeding');
  }
  insertUser.run(
    'Demo Teacher',
    'teacher@example.com',
    bcrypt.hashSync(teacherPassword, 10),
    'teacher'
  );
  insertUser.run(
    'Demo Student',
    'student@example.com',
    bcrypt.hashSync(studentPassword, 10),
    'student'
  );
  console.log('Seeded demo teacher and student accounts from environment variables.');
} else {
  console.log('Database already contains users; seed skipped.');
}

db.close();
