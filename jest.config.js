module.exports = {
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  testMatch: [
    '**/tests/unit/**/*.test.js',
    '**/tests/integration/**/*.test.js',
    '**/tests/system/**/*.test.js'
  ],
  collectCoverageFrom: [
    'backend/**/*.js',
    '!backend/server.js',
    '!backend/database/seed.js'
  ]
};
