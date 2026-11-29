const resultModel = require('../models/resultModel');
const attemptModel = require('../models/attemptModel');
const examModel = require('../models/examModel');
const { success } = require('../utils/responseHandler');

const RESULT_TYPES = [
  ['mcq', 'show_mcq_scores'],
  ['true_false', 'show_true_false_scores'],
  ['fill_blank', 'show_fill_blank_scores'],
  ['subjective', 'show_subjective_scores']
];

function visibleStudentResult(result) {
  const categories = {};
  let allCategoriesReleased = true;
  for (const [questionType, visibilityColumn] of RESULT_TYPES) {
    const category = result.score_breakdown[questionType];
    if (!category || category.total_marks === 0) continue;
    const released = result[visibilityColumn] === 1;
    const pending = category.pending_count > 0;
    categories[questionType] = {
      released: released && !pending,
      pending,
      obtained_marks: released && !pending ? category.obtained_marks : null,
      total_marks: released && !pending ? category.total_marks : null
    };
    if (!released || pending) allCategoriesReleased = false;
  }
  return {
    exam_title: result.exam_title,
    grading_status: result.grading_status,
    score_breakdown: categories,
    obtained_marks: allCategoriesReleased ? result.obtained_marks : null,
    total_marks: allCategoriesReleased ? result.total_marks : null,
    percentage: allCategoriesReleased ? result.percentage : null,
    passed: allCategoriesReleased ? result.passed : null,
    subjective_results: result.show_subjective_scores === 1 &&
      result.grading_status === 'graded'
      ? result.subjective_results
      : []
  };
}

function getResult(req, res, next) {
  try {
    const attempt = attemptModel.findById(req.params.attemptId);
    if (!attempt) throw Object.assign(new Error('Attempt not found'), { statusCode: 404 });
    if (attempt.student_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    const result = resultModel.findByAttempt(attempt.id);
    if (!result) throw Object.assign(new Error('Result not generated'), { statusCode: 404 });
    const exam = examModel.findById(attempt.exam_id);
    success(res, visibleStudentResult({
      ...result,
      exam_id: attempt.exam_id,
      exam_title: exam.title,
      show_mcq_scores: exam.show_mcq_scores,
      show_true_false_scores: exam.show_true_false_scores,
      show_fill_blank_scores: exam.show_fill_blank_scores,
      show_subjective_scores: exam.show_subjective_scores,
      score_breakdown: resultModel.scoreBreakdown(null, attempt.exam_id, attempt.id),
      subjective_results: resultModel.subjectiveResults(null, attempt.exam_id, attempt.id)
    }));
  } catch (error) { next(error); }
}

function listResults(req, res) {
  success(res, resultModel.listByStudent(req.user.id).map(visibleStudentResult));
}

function listExamSummary(req, res, next) {
  try {
    const exam = examModel.findById(req.params.examId);
    if (!exam) throw Object.assign(new Error('Examination not found'), { statusCode: 404 });
    if (exam.teacher_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    success(res, resultModel.listSummaryByExam(req.params.examId));
  } catch (error) { next(error); }
}

function gradeSubjective(req, res, next) {
  try {
    const outcome = resultModel.gradeSubjectiveAttempt(
      Number(req.params.attemptId),
      req.user.id,
      req.body.grades
    );
    if (outcome.status === 'not_found') {
      throw Object.assign(new Error('Attempt not found'), { statusCode: 404 });
    }
    if (outcome.status === 'forbidden') {
      throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    }
    if (outcome.status === 'not_submitted') {
      throw Object.assign(new Error('Only submitted attempts can be graded'), { statusCode: 409 });
    }
    if (outcome.status === 'no_subjective_questions') {
      throw Object.assign(new Error('This attempt has no subjective questions'), { statusCode: 409 });
    }
    if (outcome.status === 'incomplete_grades') {
      throw Object.assign(new Error('Provide a grade for every subjective question'), { statusCode: 400 });
    }
    if (outcome.status === 'invalid_grade') {
      throw Object.assign(new Error('One or more grades are invalid'), { statusCode: 400 });
    }
    success(res, outcome.result);
  } catch (error) { next(error); }
}

module.exports = { getResult, listResults, listExamSummary, gradeSubjective };
