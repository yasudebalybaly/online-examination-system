const teacher = typeof requireAuth === 'function' ? requireAuth('teacher') : null;

const scoreLabels = {
  mcq: 'Multiple-choice',
  true_false: 'True/false',
  fill_blank: 'Fill-in-the-blank',
  subjective: 'Subjective'
};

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
      `Average (graded): ${summary.average_percentage}%`,
      `Passed: ${summary.passed_count}`,
      `Failed: ${summary.failed_count}`,
      `Awaiting subjective review: ${summary.pending_review_count}`
    ].forEach(text => {
      const p = document.createElement('p');
      p.textContent = text;
      summaryContainer.append(p);
    });

    const cards = document.createElement('div');
    cards.className = 'grid';
    summary.attempts.forEach(attempt => {
      cards.append(createAttemptCard(attempt));
    });
    document.getElementById('result-table').replaceChildren(cards);
  } catch (error) {
    const message = document.createElement('p');
    message.className = 'error';
    message.textContent = error.message;
    document.getElementById('summary').replaceChildren(message);
  }
}

function createAttemptCard(attempt) {
  const card = document.createElement('article');
  card.className = 'card result-attempt';
  const student = document.createElement('h2');
  student.textContent = attempt.student_name;
  card.append(student);

  const status = document.createElement('p');
  status.className = 'status-pill';
  status.textContent = attempt.grading_status === 'pending' ? 'Awaiting subjective review' : 'Graded';
  card.append(status);
  addLine(card, `Total: ${attempt.obtained_marks} / ${attempt.total_marks}`);
  if (attempt.grading_status === 'graded') {
    addLine(card, `Percentage: ${attempt.percentage}%`);
    addLine(card, `Result: ${attempt.passed ? 'Passed' : 'Failed'}`);
  }
  addLine(card, `Submitted: ${attempt.submitted_at || 'Unknown'}`);

  Object.entries(attempt.score_breakdown || {}).forEach(([type, score]) => {
    const value = score.pending
      ? `${score.obtained_marks} / ${score.total_marks} (review pending)`
      : `${score.obtained_marks} / ${score.total_marks}`;
    addLine(card, `${scoreLabels[type] || type}: ${value}`);
  });

  if (attempt.subjective_questions && attempt.subjective_questions.length) {
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Review subjective answers';
    details.append(summary);
    const form = document.createElement('form');
    form.className = 'grading-form';
    attempt.subjective_questions.forEach((question, index) => {
      const fieldset = document.createElement('fieldset');
      fieldset.className = 'grade-question';
      const legend = document.createElement('legend');
      legend.textContent = `Question ${index + 1} (${question.marks} marks)`;
      fieldset.append(legend);
      addLine(fieldset, question.question_text);
      addLine(fieldset, `Student answer: ${question.answer_text || 'No answer provided'}`);

      const marksLabel = document.createElement('label');
      marksLabel.textContent = 'Marks awarded';
      const marksInput = document.createElement('input');
      marksInput.type = 'number';
      marksInput.min = '0';
      marksInput.max = String(question.marks);
      marksInput.step = '0.5';
      marksInput.required = true;
      marksInput.value = question.awarded_marks == null ? '' : String(question.awarded_marks);
      marksInput.dataset.questionId = String(question.question_id);
      marksLabel.append(marksInput);
      fieldset.append(marksLabel);

      const feedbackLabel = document.createElement('label');
      feedbackLabel.textContent = 'Feedback (optional)';
      const feedback = document.createElement('textarea');
      feedback.maxLength = 2000;
      feedback.value = question.teacher_feedback || '';
      feedback.dataset.feedbackFor = String(question.question_id);
      feedbackLabel.append(feedback);
      fieldset.append(feedbackLabel);
      form.append(fieldset);
    });
    const message = document.createElement('p');
    message.className = 'grade-message';
    message.setAttribute('role', 'status');
    form.append(message);
    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'btn';
    submit.textContent = 'Save subjective grades';
    form.append(submit);
    form.addEventListener('submit', event => saveSubjectiveGrades(event, attempt.attempt_id, form));
    details.append(form);
    card.append(details);
  }
  return card;
}

async function saveSubjectiveGrades(event, attemptId, form) {
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  const message = form.querySelector('.grade-message');
  button.disabled = true;
  message.className = 'notice grade-message';
  message.textContent = 'Saving grades...';
  const grades = Array.from(form.querySelectorAll('input[data-question-id]')).map(input => {
    const questionId = input.dataset.questionId;
    const feedback = form.querySelector(`[data-feedback-for="${questionId}"]`);
    return {
      question_id: Number(questionId),
      awarded_marks: Number(input.value),
      teacher_feedback: feedback.value
    };
  });
  try {
    await apiRequest(`/results/attempt/${attemptId}/grade`, {
      method: 'PUT',
      body: JSON.stringify({ grades })
    });
    message.className = 'success grade-message';
    message.textContent = 'Subjective grades saved.';
    await initializeTeacherResults();
  } catch (error) {
    message.className = 'error grade-message';
    message.textContent = error.message;
    button.disabled = false;
  }
}

function addLine(parent, text) {
  const line = document.createElement('p');
  line.textContent = text;
  parent.append(line);
}

initializeTeacherResults();
