const fs = require('fs');
const path = require('path');
const vm = require('vm');

const apiSource = fs.readFileSync(
  path.join(__dirname, '../../frontend/js/api.js'),
  'utf8'
);

function loadApiRequest({ protocol = 'http:', fetch } = {}) {
  const context = {
    window: {
      APP_CONFIG: { apiBaseUrl: '/api' },
      location: { protocol }
    },
    localStorage: { getItem: jest.fn(() => null) },
    fetch
  };
  vm.createContext(context);
  vm.runInContext(apiSource, context);
  return vm.runInContext('apiRequest', context);
}

describe('frontend API client', () => {
  test('explains that the application must be opened through the server when loaded from a file', async () => {
    const fetch = jest.fn();
    const apiRequest = loadApiRequest({ protocol: 'file:', fetch });

    await expect(apiRequest('/auth/login')).rejects.toThrow(
      'Start the server with `npm start`, then open http://localhost:3000'
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  test('reports an HTML response instead of a generic invalid-response message', async () => {
    const fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 404,
      headers: { get: () => 'text/html; charset=utf-8' }
    });
    const apiRequest = loadApiRequest({ fetch });

    await expect(apiRequest('/auth/login')).rejects.toThrow(
      'Expected JSON from /auth/login, but received text/html; charset=utf-8 (HTTP 404)'
    );
  });

  test('explains how to recover from an API route missing on an outdated backend', async () => {
    const fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 404,
      headers: { get: () => 'application/json' },
      json: jest.fn().mockResolvedValue({
        success: false,
        message: 'API endpoint not found'
      })
    });
    const apiRequest = loadApiRequest({ fetch });

    await expect(apiRequest('/exams/20', { method: 'DELETE' })).rejects.toThrow(
      'API route not found: DELETE /exams/20. The backend may be outdated. Stop it, run `npm start` from this project directory'
    );
  });

  test('returns the data from a valid JSON API response', async () => {
    const result = { token: 'test-token', user: { id: 1, role: 'student' } };
    const fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json; charset=utf-8' },
      json: jest.fn().mockResolvedValue({ success: true, data: result })
    });
    const apiRequest = loadApiRequest({ fetch });

    await expect(apiRequest('/auth/login')).resolves.toEqual(result);
  });
});
