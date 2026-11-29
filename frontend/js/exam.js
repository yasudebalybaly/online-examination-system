const examUser = typeof requireAuth === 'function' ? requireAuth('student') : null;

async function initializeExam() {
  if (!examUser) return;
  const params = new URLSearchParams(location.search);
  const examId = params.get('examId');
  const attemptId = params.get('attemptId');
  if (!examId || !attemptId) {
    showExamMessage('Missing examination or attempt identifier.');
    return;
  }
  try {
    const exam = await apiRequest(`/exams/${examId}`);
    document.getElementById('exam-name').textContent = exam.title;
    document.getElementById('question-list').innerHTML = exam.questions.map((question, index) => `
      <article class="card question-card"><h2>${index + 1}. ${escapeExamHtml(question.question_text)}</h2><div class="options">
      ${['A','B','C','D'].map(option => `<label class="option-label"><input type="radio" name="question-${question.id}" value="${option}"> ${option}. ${escapeExamHtml(question[`option_${option.toLowerCase()}`])}</label>`).join('')}
      </div></article>`).join('');
    startTimer(exam.duration_minutes * 60);
  } catch (error) { showExamMessage(error.message); }

  document.getElementById('exam-form').addEventListener('submit', async event => {
    event.preventDefault();
    const params = new URLSearchParams(location.search);
    const exam = await apiRequest(`/exams/${params.get('examId')}`).catch(() => null);
    if (!exam) return showExamMessage('Unable to prepare submission.');
    const answers = exam.questions.map(question => {
      const selected = document.querySelector(`input[name="question-${question.id}"]:checked`);
      return { question_id:question.id, selected_option:selected ? selected.value : null };
    });
    try {
      const result = await apiRequest(`/attempts/${params.get('attemptId')}/submit`, { method:'POST', body:JSON.stringify({answers}) });
      location.href = `result.html?attemptId=${params.get('attemptId')}`;
    } catch (error) { showExamMessage(error.message); }
  });
}

function startTimer(seconds) {
  const timer = document.getElementById('timer');
  const interval = setInterval(() => {
    if (seconds <= 0) {
      clearInterval(interval);
      document.getElementById('exam-form').requestSubmit();
      return;
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    timer.textContent = `Time remaining: ${minutes}:${String(remainingSeconds).padStart(2,'0')}`;
    seconds--;
  }, 1000);
}

function showExamMessage(message) { document.getElementById('message').textContent = message; }
function escapeExamHtml(value) { const div = document.createElement('div'); div.textContent = String(value); return div.innerHTML; }

initializeExam();
