function calculateScore(answers, questions) {
  const answerMap = new Map(answers.map(answer => [answer.question_id, answer.selected_option]));
  let obtainedMarks = 0;
  let totalMarks = 0;
  for (const question of questions) {
    totalMarks += Number(question.marks);
    if (answerMap.get(question.id) === question.correct_option) {
      obtainedMarks += Number(question.marks);
    }
  }
  return { obtainedMarks, totalMarks };
}

function calculatePercentage(obtainedMarks, totalMarks) {
  if (totalMarks <= 0) return 0;
  return Number(((obtainedMarks / totalMarks) * 100).toFixed(2));
}

function evaluatePass(obtainedMarks, passingMarks) {
  return obtainedMarks >= Number(passingMarks);
}

function normalizeText(value) {
  return String(value || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function gradeAttempt(answers, questions) {
  const answerByQuestion = new Map(answers.map(answer => [answer.question_id, answer]));
  const questionGrades = questions.map(question => {
    const answer = answerByQuestion.get(question.id) || {};
    let awardedMarks = null;
    if (question.question_type === 'subjective') {
      if (answer.awarded_marks !== null && answer.awarded_marks !== undefined) {
        awardedMarks = Number(answer.awarded_marks);
      }
    } else {
      const correct = question.question_type === 'fill_blank'
        ? normalizeText(answer.answer_text) === normalizeText(question.correct_answer)
        : answer.selected_option === question.correct_option;
      awardedMarks = correct ? Number(question.marks) : 0;
    }
    return {
      question_id: question.id,
      question_type: question.question_type || 'mcq',
      max_marks: Number(question.marks),
      awarded_marks: awardedMarks
    };
  });

  const totalMarks = questionGrades.reduce((sum, item) => sum + item.max_marks, 0);
  const obtainedMarks = questionGrades.reduce(
    (sum, item) => sum + (item.awarded_marks === null ? 0 : item.awarded_marks),
    0
  );
  const pendingSubjective = questionGrades.some(
    item => item.question_type === 'subjective' && item.awarded_marks === null
  );
  const scoreBreakdown = {};
  for (const item of questionGrades) {
    if (!scoreBreakdown[item.question_type]) {
      scoreBreakdown[item.question_type] = { obtained_marks: 0, total_marks: 0, pending: false };
    }
    const category = scoreBreakdown[item.question_type];
    category.total_marks += item.max_marks;
    if (item.awarded_marks === null) {
      category.pending = true;
    } else {
      category.obtained_marks += item.awarded_marks;
    }
  }

  return {
    questionGrades,
    scoreBreakdown,
    obtainedMarks,
    totalMarks,
    pendingSubjective,
    percentage: calculatePercentage(obtainedMarks, totalMarks)
  };
}

module.exports = {
  calculateScore,
  calculatePercentage,
  evaluatePass,
  normalizeText,
  gradeAttempt
};
