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

module.exports = { calculateScore, calculatePercentage, evaluatePass };
