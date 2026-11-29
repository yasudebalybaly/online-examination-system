const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

function getDatabasePath() {
  if (process.env.NODE_ENV === 'test') {
    return process.env.TEST_DB_PATH || path.join(__dirname, '..', 'database', 'test.sqlite');
  }
  return process.env.DB_PATH || path.join(__dirname, '..', 'database', 'examinations.sqlite');
}

function openDatabase() {
  const databasePath = path.resolve(getDatabasePath());
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const db = new Database(databasePath);
  db.pragma('foreign_keys = ON');
  return db;
}

function initializeDatabase(db) {
  const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
  db.exec(fs.readFileSync(schemaPath, 'utf8'));
  return db;
}

module.exports = { openDatabase, initializeDatabase, getDatabasePath };
