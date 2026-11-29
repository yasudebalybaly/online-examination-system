process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-jwt-secret';
process.env.TEST_DB_PATH = './backend/database/test.sqlite';

const fs = require('fs');
const path = require('path');
const testDatabase = path.resolve(process.env.TEST_DB_PATH);
if (fs.existsSync(testDatabase)) fs.unlinkSync(testDatabase);
