const { randomUUID } = require('crypto');

const defaultExam = {
  title: 'Software Quality Fundamentals',
  course_name: 'Software Quality Fundamentals',
  description: 'Initial examination',
  duration_minutes: 30,
  passing_marks: 1
};

function createExamPayload(overrides = {}) {
  const generatedKey = `TEST-${randomUUID().replace(/-/g, '').slice(0, 20).toUpperCase()}`;
  return {
    ...defaultExam,
    ...overrides,
    exam_key: Object.prototype.hasOwnProperty.call(overrides, 'exam_key')
      ? overrides.exam_key
      : generatedKey
  };
}

module.exports = {
  teacher: { name:'Test Teacher', email:'teacher.test@example.com', password:'Teacher@123', role:'teacher' },
  student: { name:'Test Student', email:'student.test@example.com', password:'Student@123', role:'student' },
  exam: createExamPayload({ exam_key: 'TEST-FIXTURE-1' }),
  createExamPayload,
  question: { question_text:'Which test type validates component behavior?', option_a:'Unit', option_b:'User acceptance', option_c:'System', option_d:'Exploratory', correct_option:'A', marks:1 }
};
