const examUser = typeof requireAuth === 'function' ? requireAuth('student') : null;
let loadedExam = null;
let submissionInProgress = false;
let pendingSaveCount = 0;
let saveHadFailure = false;
let countdownTimer = null;
let autoSubmissionTriggered = false;

async function initializeExam() {
  if (!examUser) return;
  const params = new URLSearchParams(location.search);
  const examId = params.get('examId');
  const attemptId = params.get('attemptId');
  if (!examId || !attemptId) {
    showExamMessage('Missing examination or attempt identifier.', 'error');
    disableSubmission();
    return;
  }
  showExamMessage('Loading examination...', 'saving');
  try {
    const exam = await apiRequest(`/exams/${examId}`);
    loadedExam = exam;
    const name = document.getElementById('exam-name');
    name.textContent = exam.title;
    const questionList = document.getElementById('question-list');
    questionList.replaceChildren();
    exam.questions.forEach((question, index) => {
      const article = document.createElement('article');
      article.className = 'card question-card';
      const heading = document.createElement('h2');
      heading.textContent = `${index + 1}. ${question.question_text}`;
      const options = document.createElement('div');
      options.className = 'options';
      ['A','B','C','D'].forEach(option => {
        const label = document.createElement('label');
        label.className = 'option-label';
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = `question-${question.id}`;
        input.value = option;
        input.addEventListener('change', saveSelectedAnswer);
        label.append(input, document.createTextNode(` ${option}. ${question[`option_${option.toLowerCase()}`]}`));
        options.append(label);
      });
      article.append(heading, options);
      questionList.append(article);
    });
    await restoreSavedAnswers(attemptId);
    if (typeof exam.due_end_time !== 'string' || !exam.due_end_time) {
      showExamMessage('Server deadline unavailable. Submission is disabled.', 'error');
      disableSubmission();
      return;
    }
    startServerCountdown(exam.due_end_time);
    showExamMessage('Examination loaded. Your answers are synchronized.', 'success');
  } catch (error) {
    showExamMessage(error.message, 'error');
    disableSubmission();
  }
  document.getElementById('exam-form').addEventListener('submit', submitExam);
}

async function restoreSavedAnswers(attemptId) {
  const answers = await apiRequest(`/attempts/${attemptId}/answers`);
  answers.forEach(answer => {
    if (!answer.selected_option) return;
    const input = document.querySelector(
      `input[name="question-${answer.question_id}"][value="${answer.selected_option}"]`
    );
    if (input) input.checked = true;
  });
}

async function saveSelectedAnswer(event) {
  if (submissionInProgress) return;
  const attemptId = new URLSearchParams(location.search).get('attemptId');
  const questionId = Number(event.target.name.replace('question-', ''));
  pendingSaveCount++;
  showExamMessage('Saving answer...', 'saving');
  try {
    await apiRequest(`/attempts/${attemptId}/answers`, {
      method: 'PUT',
      body: JSON.stringify({ question_id: questionId, selected_option: event.target.value })
    });
    saveHadFailure = false;
    showExamMessage('Answer saved.', 'success');
  } catch (error) {
    saveHadFailure = true;
    showExamMessage(`Answer not saved: ${error.message}`, 'error');
  } finally {
    pendingSaveCount--;
  }
}

function startServerCountdown(dueEndTime) {
  if (countdownTimer) clearInterval(countdownTimer);
  const deadline = new Date(dueEndTime).getTime();
  if (!Number.isFinite(deadline)) {
    showExamMessage('Server deadline is invalid. Submission is disabled.', 'error');
    disableSubmission();
    return;
  }
  const update = () => {
    const remaining = deadline - Date.now();
    const timer = document.getElementById('timer');
    if (remaining <= 0) {
      timer.textContent = 'Time expired';
      if (!submissionInProgress && !autoSubmissionTriggered && pendingSaveCount === 0) {
        autoSubmissionTriggered = true;
        document.getElementById('exam-form').requestSubmit();
      }
      return;
    }
    timer.textContent = `Time remaining: ${Math.floor(remaining / 60000)}:${String(Math.floor((remaining % 60000) / 1000)).padStart(2, '0')}`;
  };
  update();
  countdownTimer = setInterval(update, 1000);
}

async function submitExam(event) {
  event.preventDefault();
  if (submissionInProgress) return;
  if (pendingSaveCount > 0) {
    showExamMessage('Answers are still being saved. Please wait.', 'saving');
    return;
  }
  if (saveHadFailure) {
    showExamMessage('At least one answer failed to save. Retry saving before submitting.', 'error');
    return;
  }
  const submitButton = document.querySelector('#exam-form button[type="submit"]');
  submissionInProgress = true;
  submitButton.disabled = true;
  showExamMessage('Submitting examination...', 'saving');
  const attemptId = new URLSearchParams(location.search).get('attemptId');
  if (!loadedExam) {
    submissionInProgress = false;
    submitButton.disabled = false;
    showExamMessage('Unable to prepare submission.', 'error');
    return;
  }
  const answers = loadedExam.questions.map(question => {
    const selected = document.querySelector(`input[name="question-${question.id}"]:checked`);
    return { question_id: question.id, selected_option: selected ? selected.value : null };
  });
  try {
    await apiRequest(`/attempts/${attemptId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers })
    });
    if (countdownTimer) clearInterval(countdownTimer);
    showExamMessage('Submitted successfully. Opening result...', 'success');
    location.href = `result.html?attemptId=${attemptId}`;
  } catch (error) {
    submissionInProgress = false;
    submitButton.disabled = false;
    showExamMessage(error.message, 'error');
  }
}

function disableSubmission() {
  const button = document.querySelector('#exam-form button[type="submit"]');
  if (button) button.disabled = true;
}

function showExamMessage(message, type) {
  const element = document.getElementById('message');
  element.className = type === 'error' ? 'error' : type === 'success' ? 'success' : 'notice';
  element.textContent = message;
}

initializeExam();
