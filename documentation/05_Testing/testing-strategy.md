# Testing Strategy

Testing combines unit, integration and system levels:
- Jest executes JavaScript unit tests.
- Supertest validates Express API behavior.
- The system test covers the complete examination workflow.
- A separate test SQLite database prevents development data loss.
- Security tests verify authentication and role restrictions.
- Basic performance checks may measure representative API response times without asserting fabricated results.
