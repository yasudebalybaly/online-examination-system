async function apiRequest(path, options = {}) {
  if (window.location.protocol === 'file:') {
    throw new Error('The app is open as a local file. Start the server with `npm start`, then open http://localhost:3000.');
  }

  const token = localStorage.getItem('oes_token');
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const apiUrl = `${window.APP_CONFIG.apiBaseUrl}${path}`;
  let response;
  try {
    response = await fetch(apiUrl, { ...options, headers });
  } catch (error) {
    throw new Error(`Cannot reach the API at ${apiUrl}. Start the server with \`npm start\` and open http://localhost:3000.`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    throw new Error(`Expected JSON from ${path}, but received ${contentType || 'an unknown response'} (HTTP ${response.status}). Start the backend and open http://localhost:3000.`);
  }

  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    throw new Error(`The API returned malformed JSON for ${path} (HTTP ${response.status}).`);
  }

  if (!payload || typeof payload !== 'object') {
    throw new Error(`The API returned an invalid response format for ${path}.`);
  }

  if (!response.ok) {
    if (response.status === 404 && payload.message === 'API endpoint not found') {
      const method = String(options.method || 'GET').toUpperCase();
      throw new Error(`API route not found: ${method} ${path}. The backend may be outdated. Stop it, run \`npm start\` from this project directory, then reload the page.`);
    }
    throw new Error(payload.message || 'Request failed');
  }

  if (!payload || typeof payload !== 'object' || !Object.prototype.hasOwnProperty.call(payload, 'data')) {
    throw new Error(`The API response for ${path} is missing the expected data.`);
  }

  return payload.data;
}
