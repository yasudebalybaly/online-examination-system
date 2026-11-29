async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('oes_token');
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${window.APP_CONFIG.apiBaseUrl}${path}`, { ...options, headers });
  const payload = await response.json().catch(() => ({ success: false, message: 'Invalid server response' }));
  if (!response.ok) throw new Error(payload.message || 'Request failed');
  return payload.data;
}
