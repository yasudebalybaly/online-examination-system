const student = typeof requireAuth === 'function' ? requireAuth('student') : null;

async function initializeStudentDashboard() {
  if (!student) return;
  const examList = document.getElementById('exam-list');
  examList.replaceChildren();
  try {
    const exams = await apiRequest('/exams');
    if (!exams.length) {
      const empty = document.createElement('article');
      empty.className = 'card';
      empty.append(document.createTextNode('No published examinations are available.'));
      examList.append(empty);
      return;
    }
    exams.forEach(exam => {
      const card = document.createElement('article');
      card.className = 'card stat-card';
      const title = document.createElement('h2');
      title.textContent = exam.title;
      const description = document.createElement('p');
      description.textContent = exam.description || 'No description';
      const details = document.createElement('p');
      details.textContent = `${exam.duration_minutes} minutes | Passing: ${exam.passing_marks}`;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn';
      button.textContent = 'Start Examination';
      button.addEventListener('click', () => startExam(exam.id));
      card.append(title, description, details, button);
      examList.append(card);
    });
  } catch (error) {
    const message = document.createElement('p');
    message.className = 'error';
    message.textContent = error.message;
    examList.append(message);
  }
}

async function startExam(examId) {
  try {
    const attempt = await apiRequest(`/attempts/${examId}/start`, { method:'POST' });
    location.href = `exam.html?examId=${examId}&attemptId=${attempt.id}`;
  } catch (error) {
    const examList = document.getElementById('exam-list');
    const message = document.createElement('p');
    message.className = 'error';
    message.textContent = error.message;
    examList.prepend(message);
  }
}

initializeStudentDashboard();
