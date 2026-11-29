const teacher = typeof requireAuth === 'function' ? requireAuth('teacher') : null;

async function initializeTeacherPage() {
  if (!teacher) return;
  if (document.getElementById('exam-list') && document.getElementById('exam-form') === null &&
      document.getElementById('question-form') === null) {
    try {
      const exams = await apiRequest('/exams');
      document.getElementById('exam-list').innerHTML = exams.length
        ? exams.map(exam => `<article class="card stat-card"><h2>${escapeHtml(exam.title)}</h2><p>Status: ${exam.status}</p><p>${exam.duration_minutes} minutes | Passing: ${exam.passing_marks}</p><a class="btn" href="manage-questions.html?examId=${exam.id}">Manage Questions</a></article>`).join('')
        : '<article class="card"><p>No examinations created yet.</p></article>';
    } catch (error) { document.getElementById('exam-list').innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`; }
  }

  const examForm = document.getElementById('exam-form');
  if (examForm) {
    examForm.addEventListener('submit', async event => {
      event.preventDefault();
      try {
        const exam = await apiRequest('/exams', { method:'POST', body:JSON.stringify({
          title:document.getElementById('title').value,
          description:document.getElementById('description').value,
          duration_minutes:Number(document.getElementById('duration').value),
          passing_marks:Number(document.getElementById('passing').value)
        }) });
        showMessage('message', 'Examination created. Add its questions next.', 'success');
        setTimeout(() => { location.href = `manage-questions.html?examId=${exam.id}`; }, 500);
      } catch (error) { showMessage('message', error.message); }
    });
  }

  const questionForm = document.getElementById('question-form');
  if (questionForm) initializeQuestionManager();
}

async function initializeQuestionManager() {
  const examId = new URLSearchParams(location.search).get('examId');
  if (!examId) { showMessage('message', 'No examination selected.'); return; }
  await loadQuestions(examId);
  document.getElementById('question-form').addEventListener('submit', async event => {
    event.preventEventDefault();
  });
  document.getElementById('question-form').onsubmit = async event => {
    event.preventDefault();
    try {
      await apiRequest(`/questions/exam/${examId}`, { method:'POST', body:JSON.stringify({
        question_text:document.getElementById('question-text').value,
        option_a:document.getElementById('option-a').value,
        option_b:document.getElementById('option-b').value,
        option_c:document.getElementById('option-c').value,
        option_d:document.getElementById('option-d').value,
        correct_option:document.getElementById('correct-option').value,
        marks:Number(document.getElementById('marks').value)
      }) });
      event.target.reset();
      showMessage('message', 'Question added.', 'success');
      await loadQuestions(examId);
    } catch (error) { showMessage('message', error.message); }
  };
  document.getElementById('publish-btn').addEventListener('click', async () => {
    try {
      await apiRequest(`/exams/${examId}/status`, { method:'PATCH', body:JSON.stringify({status:'published'}) });
      showMessage('message', 'Examination published.', 'success');
    } catch (error) { showMessage('message', error.message); }
  });
}

async function loadQuestions(examId) {
  try {
    const exam = await apiRequest(`/exams/${examId}`);
    document.getElementById('exam-title').textContent = exam.title;
    const questions = await apiRequest(`/questions/exam/${examId}`);
    document.getElementById('question-list').innerHTML = questions.length
      ? questions.map((q, index) => `<article><h3>${index + 1}. ${escapeHtml(q.question_text)}</h3><p>A. ${escapeHtml(q.option_a)} | B. ${escapeHtml(q.option_b)} | C. ${escapeHtml(q.option_c)} | D. ${escapeHtml(q.option_d)}</p><p>Correct: ${q.correct_option} | Marks: ${q.marks}</p></article>`).join('')
      : '<p>No questions have been added.</p>';
  } catch (error) { showMessage('message', error.message); }
}

function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = String(value);
  return div.innerHTML;
}

initializeTeacherPage();
