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
      const owner = document.createElement('p');
      owner.className = 'exam-owner-line';
      owner.textContent = `${exam.course_name || 'Course not set'} · Created by ${exam.teacher_name || 'Teacher'}`;
      const description = document.createElement('p');
      description.textContent = exam.description || 'No description';
      const details = document.createElement('p');
      details.textContent = `${exam.duration_minutes} minutes | Passing: ${exam.passing_marks}`;
      const form = document.createElement('form');
      form.className = 'exam-key-form';
      const label = document.createElement('label');
      label.htmlFor = `exam-key-${exam.id}`;
      label.textContent = 'Exam key from your teacher';
      const keyInput = document.createElement('input');
      keyInput.id = label.htmlFor;
      keyInput.name = 'exam_key';
      keyInput.type = 'text';
      keyInput.minLength = 4;
      keyInput.maxLength = 32;
      keyInput.pattern = '[A-Za-z0-9][A-Za-z0-9\\x2D]{3,31}';
      keyInput.autocomplete = 'off';
      keyInput.required = true;
      const button = document.createElement('button');
      button.type = 'submit';
      button.className = 'btn';
      button.textContent = 'Start Examination';
      const message = document.createElement('p');
      message.className = 'exam-key-message';
      message.setAttribute('role', 'status');
      message.setAttribute('aria-live', 'polite');
      form.append(label, keyInput, button, message);
      form.addEventListener('submit', event => {
        event.preventDefault();
        startExam(exam.id, keyInput.value, button, message);
      });
      card.append(title, owner, description, details, form);
      examList.append(card);
    });
  } catch (error) {
    const message = document.createElement('p');
    message.className = 'error';
    message.textContent = error.message;
    examList.append(message);
  }
}

async function startExam(examId, examKey, button, message) {
  button.disabled = true;
  message.className = 'exam-key-message notice';
  message.textContent = 'Checking exam key...';
  try {
    const attempt = await apiRequest(`/attempts/${examId}/start`, {
      method: 'POST',
      body: JSON.stringify({ exam_key: examKey })
    });
    location.href = `exam.html?examId=${examId}&attemptId=${attempt.id}`;
  } catch (error) {
    message.textContent = error.message;
    message.className = 'exam-key-message error';
    button.disabled = false;
  }
}

initializeStudentDashboard();
