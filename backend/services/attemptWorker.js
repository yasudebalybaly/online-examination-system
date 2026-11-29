const { openDatabase } = require('../config/database');
const { finalizeAutomaticSubmission } = require('./submissionService');
const { LATE_SUBMISSION_TOLERANCE_MS } = require('./examService');

function startAttemptWorker({
  intervalMs = Number(process.env.ATTEMPT_WORKER_INTERVAL_MS) || 5000,
  now = () => Date.now(),
  openDatabase: openDatabaseFactory = openDatabase
} = {}) {
  if (intervalMs < 100) intervalMs = 100;
  let running = false;
  let timer = null;

  async function processExpiredAttempts() {
    if (running) return;
    running = true;
    try {
      let expiredAttempts;
      let db;
      try {
        db = openDatabaseFactory();
        const pollTime = now();
        const cutoff = new Date(
          pollTime - LATE_SUBMISSION_TOLERANCE_MS - 1
        ).toISOString();
        expiredAttempts = db.prepare(
          `SELECT id
           FROM attempts
           WHERE status = 'in_progress'
             AND due_end_time IS NOT NULL
             AND due_end_time <= ?
           ORDER BY due_end_time ASC`
        ).all(cutoff);
      } finally {
        if (db) db.close();
      }
      if (!Array.isArray(expiredAttempts)) {
        return;
      }

      for (const item of expiredAttempts) {
        try {
          finalizeAutomaticSubmission({
            attemptId: item.id,
            now: now()
          });
        } catch (error) {
          if (error.statusCode !== 409) {
            console.error(
              `Automatic attempt finalization failed for attempt ${item.id}`
            );
          }
        }
      }
    } catch (error) {
      console.error('Automatic attempt polling failed');
    } finally {
      running = false;
    }
  }

  timer = setInterval(() => {
    Promise.resolve(processExpiredAttempts()).catch(() => {});
  }, intervalMs);
  timer.unref();
  Promise.resolve(processExpiredAttempts()).catch(() => {});

  return {
    processExpiredAttempts,
    stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    },
    isRunning() {
      return running;
    }
  };
}

module.exports = { startAttemptWorker };
