const student = typeof requireAuth === 'function' ? requireAuth('student') : null;

async function initializeStudentDashboard() {
  if (!student) return;
  try {
    const exams = await apiRequest('/exams');
    document.getElementById('exam-list').innerHTML = exams.length
      ? exams.map(exam => `<article class="card stat-card"><h2>${escapeStudentHtml(exam.title)}</h2><p>${escapeStudentHtml(exam.description || 'No description')}</p><p>${exam.duration_minutes} minutes | Passing: ${exam.passing_marks}</p><button class="btn" onclick="startExam(${exam.id})">Start Examination</button></article>`).join('')
      : '<article class="card"><p>No published examinations are available.</p></article>';
  } catch (error) {
    document.getElementById('exam-list').innerHTML = `<p class="error">${escapeStudentHtml(error.message)}</p>`;
  }
}

async function startExam(examId) {
  try {
    const attempt = await apiRequest(`/attempts/${examId}/start`, { method:'POST' });
    location.href = `exam.html?examId=${examId}&attemptId=${attempt.id}`;
  } catch (error) { alert(error.message); }
}

function escapeStudentHtml(value) {
  const div = document.createElement('div');
  div.textContent = String(value);
  return div.innerHTML;
}

initializeStudentDashboard();
