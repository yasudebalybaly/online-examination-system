const resultUser = typeof requireAuth === 'function' ? requireAuth('student') : null;

const scoreLabels = {
  mcq: 'Multiple-choice',
  true_false: 'True/false',
  fill_blank: 'Fill-in-the-blank',
  subjective: 'Subjective'
};

async function initializeResults() {
  if (!resultUser) return;
  const attemptId = new URLSearchParams(location.search).get('attemptId');
  const container = document.getElementById('result-list');
  container.replaceChildren();
  try {
    const results = attemptId
      ? [await apiRequest(`/results/attempt/${attemptId}`)]
      : await apiRequest('/results');
    if (!results.length) {
      const empty = document.createElement('p');
      empty.className = 'notice';
      empty.textContent = 'No examination results are available yet.';
      container.append(empty);
      return;
    }
    results.forEach(result => {
      const card = document.createElement('article');
      card.className = 'card stat-card';
      const title = document.createElement('h2');
      title.textContent = result.exam_title || 'Examination Result';
      card.append(title);

      const breakdown = result.score_breakdown || {};
      const categories = Object.entries(breakdown);
      if (!categories.length) {
        addResultLine(card, 'Score details have not been released by your teacher.');
      } else {
        categories.forEach(([type, score]) => {
          const label = scoreLabels[type] || type;
          if (score.pending) {
            addResultLine(card, `${label}: awaiting teacher review.`);
          } else if (score.released) {
            addResultLine(card, `${label}: ${score.obtained_marks} / ${score.total_marks}`);
          } else {
            addResultLine(card, `${label}: not released yet.`);
          }
        });
      }
      (result.subjective_results || []).forEach(item => {
        addResultLine(card, `Subjective question: ${item.question_text}`);
        addResultLine(card, `Your answer: ${item.answer_text || 'No answer provided'}`);
        addResultLine(card, `Question score: ${item.awarded_marks} / ${item.marks}`);
        if (item.teacher_feedback) addResultLine(card, `Teacher feedback: ${item.teacher_feedback}`);
      });

      if (result.obtained_marks !== null && result.obtained_marks !== undefined) {
        addResultLine(card, `Overall score: ${result.obtained_marks} / ${result.total_marks}`);
        addResultLine(card, `Percentage: ${result.percentage}%`);
        addResultLine(card, `Status: ${result.passed ? 'Passed' : 'Failed'}`);
      } else if (result.grading_status === 'pending') {
        addResultLine(card, 'Your teacher is reviewing the subjective answers.');
      } else {
        addResultLine(card, 'Overall score is hidden until all score categories are released.');
      }
      container.append(card);
    });
  } catch (error) {
    const message = document.createElement('p');
    message.className = 'error';
    message.textContent = error.message;
    container.append(message);
  }
}

function addResultLine(parent, text) {
  const line = document.createElement('p');
  line.textContent = text;
  parent.append(line);
}

initializeResults();
