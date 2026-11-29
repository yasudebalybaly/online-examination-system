const teacher = typeof requireAuth === 'function' ? requireAuth('teacher') : null;

async function initializeTeacherResults() {
  if (!teacher) return;
  const examId = new URLSearchParams(location.search).get('examId');
  if (!examId) {
    document.getElementById('summary').textContent = 'No examination selected.';
    return;
  }
  try {
    const exam = await apiRequest(`/exams/${examId}`);
    document.getElementById('result-title').textContent = `${exam.title} Results`;
    const summary = await apiRequest(`/results/exam/${examId}/summary`);
    const summaryContainer = document.getElementById('summary');
    summaryContainer.replaceChildren();
    [
      `Attempts: ${summary.attempt_count}`,
      `Average: ${summary.average_percentage}%`,
      `Passed: ${summary.passed_count}`,
      `Failed: ${summary.failed_count}`
    ].forEach(text => {
      const p = document.createElement('p');
      p.textContent = text;
      summaryContainer.append(p);
    });

    const table = document.createElement('table');
    table.className = 'table';
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    ['Student','Marks','Percentage','Status','Submitted'].forEach(label => {
      const th = document.createElement('th');
      th.textContent = label;
      headRow.append(th);
    });
    thead.append(headRow);
    table.append(thead);
    const tbody = document.createElement('tbody');
    summary.attempts.forEach(attempt => {
      const row = document.createElement('tr');
      [
        attempt.student_name,
        String(attempt.obtained_marks),
        `${attempt.percentage}%`,
        attempt.passed ? 'Passed' : 'Failed',
        attempt.submitted_at || ''
      ].forEach(value => {
        const td = document.createElement('td');
        td.textContent = value;
        row.append(td);
      });
      tbody.append(row);
    });
    table.append(tbody);
    document.getElementById('result-table').replaceChildren(table);
  } catch (error) {
    const message = document.createElement('p');
    message.className = 'error';
    message.textContent = error.message;
    document.getElementById('summary').replaceChildren(message);
  }
}

initializeTeacherResults();
