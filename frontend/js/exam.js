const examUser = typeof requireAuth === 'function' ? requireAuth('student') : null;
let loadedExam = null;
let submissionInProgress = false;
let saveInProgress = false;
let pendingSaveCount = 0;
let saveHadFailure = false;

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
    loadedExam = exam;
    document.getElementById('exam-name').textContent = exam.title;
    document.getElementById('question-list').innerHTML = exam.questions.map((question, index) => `
      <article class="card question-card"><h2>${index + 1}. ${escapeExamHtml(question.question_text)}</h2><div class="options">
      ${['A','B','C','D'].map(option => `<label class="option-label"><input type="radio" name="question-${question.id}" value="${option}"> ${option}. ${escapeExamHtml(question[`option_${option.toLowerCase()}`])}</label>`).join('')}
      </div></article>`).join('');
    document.querySelectorAll('input[type="radio"][name^="question-"]').forEach(input => {
      input.addEventListener('change', saveSelectedAnswer);
    });
    await restoreSavedAnswers(attemptId);
    const dueEndTime = exam.due_end_time;
    const deadlineTime = dueEndTime ? new Date(dueEndTime).getTime() : 0;
    if (deadlineTime) {
      startTimer(Math.max(0, Math.ceil((deadlineTime - Date.now()) / 1000)));
    } else {
      showExamMessage('Server deadline unavailable. Submission is disabled.');
      document.querySelector('#exam-form button[type="submit"]').disabled = true;
    }
  } catch (error) { showExamMessage(error.message); }

  document.getElementById('exam-form').addEventListener('submit', async event => {
    event.preventDefault();
    if (submissionInProgress) return;
    if (pendingSaveCount > 0) {
      showExamMessage('Answers are still being saved. Please wait.');
      return;
    }
    if (saveHadFailure) {
      showExamMessage('Some answers failed to save. Retry saving before submitting.');
      return;
    }
    const submitButton = event.submitter;
    submissionInProgress = true;
    if (submitButton) submitButton.disabled = true;
    showExamMessage('Submitting examination...');
    const params = new URLSearchParams(location.search);
    if (!loadedExam) {
      submissionInProgress = false;
      if (submitButton) submitButton.disabled = false;
      showExamMessage('Unable to prepare submission.');
      return;
    }
    const answers = loadedExam.questions.map(question => {
      const selected = document.querySelector(`input[name="question-${question.id}"]:checked`);
      return { question_id:question.id, selected_option:selected ? selected.value : null };
    });
    try {
      const result = await apiRequest(`/attempts/${params.get('attemptId')}/submit`, { method:'POST', body:JSON.stringify({answers}) });
      location.href = `result.html?attemptId=${params.get('attemptId')}`;
    } catch (error) {
      showExamMessage(error.message);
      submissionInProgress = false;
      if (submitButton) submitButton.disabled = false;
    }
  });
}

async function restoreSavedAnswers(attemptId) {
  try {
    const answers = await apiRequest(`/attempts/${attemptId}/answers`);
    for (const answer of answers) {
      if (!answer.selected_option) continue;
      const input = document.querySelector(
        `input[name="question-${answer.question_id}"][value="${answer.selected_option}"]`
      );
      if (input) input.checked = true;
    }
  } catch (error) {
    saveHadFailure = true;
    showExamMessage(`Unable to restore saved answers: ${error.message}`);
  }
}

async function saveSelectedAnswer(event) {
  const params = new URLSearchParams(location.search);
  const attemptId = params.get('attemptId');
  const questionId = Number(event.target.name.replace('question-', ''));
  pendingSaveCount++;
  saveInProgress = true;
  showExamMessage('Saving answer...');
  try {
    await apiRequest(`/attempts/${attemptId}/answers`, {
      method: 'PUT',
      body: JSON.stringify({
        question_id: questionId,
        selected_option: event.target.value
      })
    });
  } catch (error) {
    saveHadFailure = true;
    showExamMessage(`Answer not saved: ${error.message}`);
  } finally {
    pendingSaveCount--;
    saveInProgress = pendingSaveCount > 0;
  }
}

function startTimer(seconds) {
  const timer = document.getElementById('timer');
  const interval = setInterval(() => {
    if (seconds <= 0) {
      clearInterval(interval);
      if (!submissionInProgress && pendingSaveCount === 0 && !saveHadFailure) {
        document.getElementById('exam-form').requestSubmit();
      } else if (!submissionInProgress) {
        showExamMessage('Exam deadline reached. Answer saving must finish before submission.');
      }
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
