const teacher = typeof requireAuth === 'function' ? requireAuth('teacher') : null;

function addElement(parent, tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  parent.append(element);
  return element;
}

async function initializeTeacherPage() {
  if (!teacher) return;
  const examList = document.getElementById('exam-list');
  const examForm = document.getElementById('exam-form');
  const questionForm = document.getElementById('question-form');

  if (examList) {
    await loadTeacherExams();
    const params = new URLSearchParams(location.search);
    if (params.get('created') === '1' || params.get('published') === '1') {
      const message = document.getElementById('dashboard-message');
      if (message) {
        message.className = 'success';
        message.textContent = params.get('published') === '1'
          ? 'Examination published successfully.'
          : 'Examination created. Add questions, then share its exam key with students.';
      }
      history.replaceState(null, '', location.pathname);
    }
  }
  if (examForm) await initializeExamForm();
  if (questionForm) await initializeQuestionManager();
}

async function loadTeacherExams() {
  const examList = document.getElementById('exam-list');
  examList.replaceChildren();
  try {
    const exams = await apiRequest('/exams');
    if (!exams.length) {
      addElement(examList, 'article', 'card', 'No examinations created yet.');
      return;
    }
    exams.forEach(exam => {
      const card = addElement(examList, 'article', 'card stat-card');
      addElement(card, 'h2', '', exam.title);
      addElement(card, 'p', 'exam-owner-line', `${exam.course_name || 'Course not set'} · Created by ${exam.teacher_name || teacher.name}`);
      addElement(card, 'p', 'exam-key-line', `Exam key: ${exam.exam_key || 'Not set — set it in Manage Questions'}`);
      const status = addElement(card, 'p', '', `Status: ${exam.status}`);
      status.className = 'status-pill';
      addElement(card, 'p', '', `${exam.duration_minutes} minutes | Passing: ${exam.passing_marks}`);
      const actions = addElement(card, 'div', 'action-list');

      if (exam.status === 'draft') {
        const edit = addElement(actions, 'a', 'btn', 'Edit');
        edit.href = `create-exam.html?examId=${exam.id}`;
        const manage = addElement(actions, 'a', 'btn secondary', 'Manage Questions');
        manage.href = `manage-questions.html?examId=${exam.id}`;
        const publish = addElement(actions, 'button', 'btn', 'Publish');
        publish.type = 'button';
        publish.addEventListener('click', () => changeExamStatus(exam.id, 'published'));
      } else if (exam.status === 'published') {
        const manage = addElement(actions, 'a', 'btn secondary', 'Manage Questions');
        manage.href = `manage-questions.html?examId=${exam.id}`;
        const close = addElement(actions, 'button', 'btn danger', 'Close');
        close.type = 'button';
        close.addEventListener('click', () => changeExamStatus(exam.id, 'closed'));
      } else {
        const manage = addElement(actions, 'a', 'btn secondary', 'View Questions & Scores');
        manage.href = `manage-questions.html?examId=${exam.id}`;
      }
      const remove = addElement(actions, 'button', 'btn danger', 'Delete');
      remove.type = 'button';
      remove.addEventListener('click', () => deleteExam(exam.id, exam.title, remove));
      const results = addElement(actions, 'a', 'btn secondary', 'View Results');
      results.href = `teacher-results.html?examId=${exam.id}`;
      examList.append(card);
    });
  } catch (error) {
    const message = addElement(examList, 'p', 'error', error.message);
    examList.append(message);
  }
}

async function changeExamStatus(examId, status) {
  try {
    await apiRequest(`/exams/${examId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    const message = document.getElementById('dashboard-message');
    if (message) {
      message.className = 'success';
      message.textContent = `Examination ${status === 'published' ? 'published' : 'closed'} successfully.`;
    }
    await loadTeacherExams();
  } catch (error) {
    const message = document.getElementById('dashboard-message');
    if (message) {
      message.className = 'error';
      message.textContent = error.message;
    }
  }
}

async function deleteExam(examId, title, button) {
  if (!confirm(`Permanently delete "${title}"? This also removes its questions, student attempts, saved answers, and results. This action cannot be undone.`)) {
    return;
  }
  button.disabled = true;
  try {
    await apiRequest(`/exams/${examId}`, { method: 'DELETE' });
    const message = document.getElementById('dashboard-message');
    if (message) {
      message.className = 'success';
      message.textContent = 'Examination deleted.';
    }
    await loadTeacherExams();
  } catch (error) {
    const message = document.getElementById('dashboard-message');
    if (message) {
      message.className = 'error';
      message.textContent = error.message;
    }
  } finally {
    button.disabled = false;
  }
}

async function initializeExamForm() {
  const params = new URLSearchParams(location.search);
  const examId = params.get('examId');
  const form = document.getElementById('exam-form');
  if (examId) {
    try {
      const exam = await apiRequest(`/exams/${examId}`);
      document.getElementById('title').value = exam.title;
      document.getElementById('course-name').value = exam.course_name || '';
      document.getElementById('exam-key').value = exam.exam_key || '';
      document.getElementById('description').value = exam.description || '';
      document.getElementById('duration').value = exam.duration_minutes;
      document.getElementById('passing').value = exam.passing_marks;
      const submit = form.querySelector('button[type="submit"]');
      submit.textContent = 'Save Changes';
      if (exam.status !== 'draft') {
        form.querySelectorAll('input,textarea,button').forEach(control => {
          control.disabled = true;
        });
        showMessage('message', 'Published or closed examinations cannot be edited.', 'error');
      }
    } catch (error) {
      showMessage('message', error.message, 'error');
    }
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const payload = {
      title: document.getElementById('title').value.trim(),
      course_name: document.getElementById('course-name').value.trim(),
      exam_key: document.getElementById('exam-key').value.trim(),
      description: document.getElementById('description').value.trim(),
      duration_minutes: Number(document.getElementById('duration').value),
      passing_marks: Number(document.getElementById('passing').value)
    };
    if (!payload.title || !payload.course_name || !/^[A-Za-z0-9][A-Za-z0-9-]{3,31}$/.test(payload.exam_key) ||
        !Number.isInteger(payload.duration_minutes) ||
        payload.duration_minutes < 1 || !Number.isInteger(payload.passing_marks) ||
        payload.passing_marks < 0) {
      showMessage('message', 'Enter a title and course, a unique 4-32 character exam key, whole-number duration and non-negative whole-number passing marks.', 'error');
      return;
    }
    try {
      let exam;
      if (examId) {
        exam = await apiRequest(`/exams/${examId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });
      } else {
        exam = await apiRequest('/exams', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }
      showMessage('message', examId ? 'Examination updated.' : 'Examination created.', 'success');
      location.href = examId
        ? `manage-questions.html?examId=${exam.id}`
        : 'teacher-dashboard.html?created=1';
    } catch (error) {
      showMessage('message', error.message, 'error');
    }
  });
}

async function initializeQuestionManager() {
  const examId = new URLSearchParams(location.search).get('examId');
  if (!examId) {
    showMessage('message', 'No examination selected.', 'error');
    return;
  }
  const form = document.getElementById('question-form');
  const publishButton = document.getElementById('publish-btn');
  const visibilityForm = document.getElementById('visibility-form');
  const accessForm = document.getElementById('exam-access-form');
  const exam = await loadQuestions(examId);
  setQuestionTypeFields();
  document.getElementById('question-type').addEventListener('change', setQuestionTypeFields);
  if (exam) {
    document.getElementById('course-name').value = exam.course_name || '';
    document.getElementById('exam-key').value = exam.exam_key || '';
    document.getElementById('show-mcq-scores').checked = exam.show_mcq_scores === 1;
    document.getElementById('show-true-false-scores').checked = exam.show_true_false_scores === 1;
    document.getElementById('show-fill-blank-scores').checked = exam.show_fill_blank_scores === 1;
    document.getElementById('show-subjective-scores').checked = exam.show_subjective_scores === 1;
  }

  accessForm.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = accessForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      await apiRequest(`/exams/${examId}/access`, {
        method: 'PATCH',
        body: JSON.stringify({
          course_name: document.getElementById('course-name').value.trim(),
          exam_key: document.getElementById('exam-key').value.trim()
        })
      });
      showMessage('access-message', 'Course name and exam key saved.', 'success');
      await loadQuestions(examId);
    } catch (error) {
      showMessage('access-message', error.message, 'error');
    } finally {
      submit.disabled = false;
    }
  });

  visibilityForm.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = visibilityForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      await apiRequest(`/exams/${examId}/result-visibility`, {
        method: 'PATCH',
        body: JSON.stringify({
          show_mcq_scores: document.getElementById('show-mcq-scores').checked,
          show_true_false_scores: document.getElementById('show-true-false-scores').checked,
          show_fill_blank_scores: document.getElementById('show-fill-blank-scores').checked,
          show_subjective_scores: document.getElementById('show-subjective-scores').checked
        })
      });
      showMessage('visibility-message', 'Score visibility settings saved.', 'success');
    } catch (error) {
      showMessage('visibility-message', error.message, 'error');
    } finally {
      submit.disabled = false;
    }
  });

  form.onsubmit = async event => {
    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    showMessage('message', 'Saving question...', 'notice');
    try {
      await apiRequest(`/questions/exam/${examId}`, {
        method: 'POST',
        body: JSON.stringify(buildQuestionPayload())
      });
      form.reset();
      setQuestionTypeFields();
      await loadQuestions(examId);
      showMessage('message', 'Question added successfully.', 'success');
    } catch (error) {
      showMessage('message', error.message, 'error');
    } finally {
      submitButton.disabled = false;
    }
  };

  publishButton.addEventListener('click', async () => {
    publishButton.disabled = true;
    try {
      await apiRequest(`/exams/${examId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'published' })
      });
      location.href = 'teacher-dashboard.html?published=1';
    } catch (error) {
      showMessage('message', error.message, 'error');
      publishButton.disabled = false;
    }
  });
}

async function loadQuestions(examId) {
  try {
    const exam = await apiRequest(`/exams/${examId}`);
    document.getElementById('exam-title').textContent = exam.title;
    const publishButton = document.getElementById('publish-btn');
    if (exam.status !== 'draft') {
      publishButton.hidden = true;
      const form = document.getElementById('question-form');
      form.querySelectorAll('input,textarea,select,button[type="submit"]').forEach(control => {
        control.disabled = true;
      });
    }
    const questions = await apiRequest(`/questions/exam/${examId}`);
    const list = document.getElementById('question-list');
    list.replaceChildren();
    if (!questions.length) {
      addElement(list, 'p', '', 'No questions have been added.');
      return exam;
    }
    questions.forEach((question, index) => {
      const article = addElement(list, 'article');
      addElement(article, 'h3', '', `${index + 1}. ${question.question_text}`);
      addElement(article, 'span', 'status-pill', questionTypeLabel(question.question_type));
      addElement(article, 'p', '', questionSummary(question));
      if (exam.status === 'draft') {
        const edit = addElement(article, 'button', 'btn secondary', 'Edit');
        edit.type = 'button';
        edit.addEventListener('click', () => editQuestion(examId, question));
        const remove = addElement(article, 'button', 'btn danger', 'Delete');
        remove.type = 'button';
        remove.addEventListener('click', () => deleteQuestion(examId, question.id));
      }
      list.append(article);
    });
    return exam;
  } catch (error) {
    showMessage('message', error.message, 'error');
    return null;
  }
}

function setQuestionTypeFields() {
  const type = document.getElementById('question-type').value;
  const groups = {
    mcq: document.getElementById('mcq-fields'),
    true_false: document.getElementById('true-false-fields'),
    fill_blank: document.getElementById('fill-blank-fields'),
    subjective: document.getElementById('subjective-fields')
  };
  Object.entries(groups).forEach(([key, group]) => {
    group.hidden = key !== type;
    group.querySelectorAll('input,select').forEach(input => {
      input.required = key === type && key !== 'subjective';
    });
  });
}

function buildQuestionPayload() {
  const type = document.getElementById('question-type').value;
  const payload = {
    question_type: type,
    question_text: document.getElementById('question-text').value.trim(),
    marks: Number(document.getElementById('marks').value)
  };
  if (type === 'mcq') {
    ['a', 'b', 'c', 'd'].forEach(option => {
      payload[`option_${option}`] = document.getElementById(`option-${option}`).value.trim();
    });
    payload.correct_option = document.getElementById('correct-option').value;
  } else if (type === 'true_false') {
    payload.correct_answer = document.getElementById('true-false-answer').value;
  } else if (type === 'fill_blank') {
    payload.correct_answer = document.getElementById('fill-blank-answer').value.trim();
  }
  return payload;
}

function questionTypeLabel(type) {
  return ({
    mcq: 'Multiple choice',
    true_false: 'True or false',
    fill_blank: 'Fill in the blank',
    subjective: 'Subjective'
  })[type] || 'Multiple choice';
}

function questionSummary(question) {
  const type = question.question_type || 'mcq';
  if (type === 'mcq') {
    return `A. ${question.option_a} | B. ${question.option_b} | C. ${question.option_c} | D. ${question.option_d} | Correct: ${question.correct_option} | ${question.marks} marks`;
  }
  if (type === 'true_false') {
    return `Correct answer: ${question.correct_answer} | ${question.marks} marks`;
  }
  if (type === 'fill_blank') {
    return `Expected answer: ${question.correct_answer} | ${question.marks} marks`;
  }
  return `Teacher graded | ${question.marks} marks`;
}

async function editQuestion(examId, question) {
  const text = prompt('Question', question.question_text);
  if (text === null) return;
  const marks = prompt('Marks', String(question.marks));
  if (marks === null) return;
  const payload = {
    question_type: question.question_type || 'mcq',
    question_text: text,
    marks: Number(marks)
  };
  if (payload.question_type === 'mcq') {
    for (const option of ['a', 'b', 'c', 'd']) {
      const value = prompt(`Option ${option.toUpperCase()}`, question[`option_${option}`]);
      if (value === null) return;
      payload[`option_${option}`] = value;
    }
    const correct = prompt('Correct option (A-D)', question.correct_option);
    if (correct === null) return;
    payload.correct_option = correct.toUpperCase();
  } else if (payload.question_type === 'true_false') {
    const correct = prompt('Correct answer (True or False)', question.correct_answer);
    if (correct === null) return;
    payload.correct_answer = correct.toLowerCase();
  } else if (payload.question_type === 'fill_blank') {
    const correct = prompt('Expected answer', question.correct_answer);
    if (correct === null) return;
    payload.correct_answer = correct;
  }
  try {
    await apiRequest(`/questions/exam/${examId}/${question.id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    await loadQuestions(examId);
    showMessage('message', 'Question updated successfully.', 'success');
  } catch (error) {
    showMessage('message', error.message, 'error');
  }
}

async function deleteQuestion(examId, questionId) {
  if (!confirm('Delete this question?')) return;
  try {
    await apiRequest(`/questions/exam/${examId}/${questionId}`, { method: 'DELETE' });
    await loadQuestions(examId);
    showMessage('message', 'Question deleted successfully.', 'success');
  } catch (error) {
    showMessage('message', error.message, 'error');
  }
}

initializeTeacherPage();
