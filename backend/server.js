require('dotenv').config();
const app = require('./app');
const { initializeDatabase, openDatabase } = require('./config/database');
const { requireJwtSecret } = require('./services/authService');
const { startAttemptWorker } = require('./services/attemptWorker');

try {
  requireJwtSecret();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

initializeDatabase(openDatabase()).close();
const port = process.env.PORT || 3000;
const server = app.listen(port, () => {
  console.log(`Online Examination System listening on http://localhost:${port}`);
});

const attemptWorker = startAttemptWorker();

function shutdown() {
  attemptWorker.stop();
  server.close(() => process.exit(0));
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
