require('dotenv').config();
const app = require('./app');
const { initializeDatabase, openDatabase } = require('./config/database');
const { requireJwtSecret } = require('./services/authService');

try {
  requireJwtSecret();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

initializeDatabase(openDatabase()).close();
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Online Examination System listening on http://localhost:${port}`);
});
