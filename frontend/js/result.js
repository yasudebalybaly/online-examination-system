const resultUser = typeof requireAuth === 'function' ? requireAuth('student') : null;

async function initializeResults() {
  if (!resultUser) return;
  const attemptId = new URLSearchParams(location.search).get('attemptId');
  const container = document.getElementById('result-list');
  container.replaceChildren();
  try {
    const results = attemptId
      ? [await apiRequest(`/results/attempt/${attemptId}`)]
      : await apiRequest('/results');
    results.forEach(result => {
      const card = document.createElement('article');
      card.className = 'card stat-card';
      const title = document.createElement('h2');
      title.textContent = result.exam_title || 'Examination Result';
      const marks = document.createElement('p');
      marks.append(document.createElement('strong'));
      marks.firstElementChild.textContent = 'Marks: ';
      marks.append(document.createTextNode(`${result.obtained_marks} / ${result.total_marks}`));
      const percentage = document.createElement('p');
      percentage.append(document.createElement('strong'));
      percentage.firstElementChild.textContent = 'Percentage: ';
      percentage.append(document.createTextNode(`${result.percentage}%`));
      const status = document.createElement('p');
      status.append(document.createElement('strong'));
      status.firstElementChild.textContent = 'Status: ';
      status.append(document.createTextNode(result.passed ? 'Passed' : 'Failed'));
      card.append(title, marks, percentage, status);
      container.append(card);
    });
  } catch (error) {
    const message = document.createElement('p');
    message.className = 'error';
    message.textContent = error.message;
    container.append(message);
  }
}
initializeResults();
