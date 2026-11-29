const resultUser = typeof requireAuth === 'function' ? requireAuth('student') : null;

async function initializeResults() {
  if (!resultUser) return;
  const attemptId = new URLSearchParams(location.search).get('attemptId');
  try {
    const results = attemptId
      ? [await apiRequest(`/results/attempt/${attemptId}`)]
      : await apiRequest('/results');
    document.getElementById('result-list').innerHTML = results.map(result => `
      <article class="card stat-card"><h2>${escapeResultHtml(result.exam_title || 'Examination Result')}</h2>
      <p><strong>Marks:</strong> ${result.obtained_marks} / ${result.total_marks}</p>
      <p><strong>Percentage:</strong> ${result.percentage}%</p>
      <p><strong>Status:</strong> ${result.passed ? 'Passed' : 'Failed'}</p></article>`).join('');
  } catch (error) {
    document.getElementById('result-list').innerHTML = `<p class="error">${escapeResultHtml(error.message)}</p>`;
  }
}

function escapeResultHtml(value) { const div = document.createElement('div'); div.textContent = String(value); return div.innerHTML; }
initializeResults();
