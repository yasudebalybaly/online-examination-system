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

  if (examList) await loadTeacherExams();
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
      addElement(card, 'p', '', `Status: ${exam.status}`);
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
      }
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
    await loadTeacherExams();
  } catch (error) {
    alert(error.message);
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
      document.getElementById('description').value = exam.description || '';
      document.getElementById('duration').value = exam.duration_minutes;
      document.getElementById('passing').value = exam.passing_marks;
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
      description: document.getElementById('description').value.trim(),
      duration_minutes: Number(document.getElementById('duration').value),
      passing_marks: Number(document.getElementById('passing').value)
    };
    if (!payload.title || payload.duration_minutes < 1 || payload.passing_marks < 0) {
      showMessage('message', 'Enter a title, positive duration and non-negative passing marks.', 'error');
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
      setTimeout(() => {
        location.href = `manage-questions.html?examId=${exam.id}`;
      }, 500);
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
  await loadQuestions(examId);

  const form = document.getElementById('question-form');
  form.onsubmit = async event => {
    event.preventDefault();
    try {
      await apiRequest(`/questions/exam/${examId}`, {
        method: 'POST',
        body: JSON.stringify({
          question_text: document.getElementById('question-text').value,
          option_a: document.getElementById('option-a').value,
          option_b: document.getElementById('option-b').value,
          option_c: document.getElementById('option-c').value,
          option_d: document.getElementById('option-d').value,
          correct_option: document.getElementById('correct-option').value,
          marks: Number(document.getElementById('marks').value)
        })
      });
      form.reset();
      showMessage('message', 'Question added.', 'success');
      await loadQuestions(examId);
    } catch (error) {
      showMessage('message', error.message, 'error');
    }
  };

  document.getElementById('publish-btn').addEventListener('click', async () => {
    try {
      await apiRequest(`/exams/${examId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'published' })
      });
      showMessage('message', 'Examination published.', 'success');
    } catch (error) {
      showMessage('message', error.message, 'error');
    }
  });
}

async function loadQuestions(examId) {
  try {
    const exam = await apiRequest(`/exams/${examId}`);
    document.getElementById('exam-title').textContent = exam.title;
    const questions = await apiRequest(`/questions/exam/${examId}`);
    const list = document.getElementById('question-list');
    list.replaceChildren();
    if (!questions.length) {
      addElement(list, 'p', '', 'No questions have been added.');
      return;
    }
    questions.forEach((question, index) => {
      const article = addElement(list, 'article');
      addElement(article, 'h3', '', `${index + 1}. ${question.question_text}`);
      addElement(article, 'p', '', `A. ${question.option_a} | B. ${question.option_b} | C. ${question.option_c} | D. ${question.option_d}`);
      addElement(article, 'p', '', `Correct: ${question.correct_option} | Marks: ${question.marks}`);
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
  } catch (error) {
    showMessage('message', error.message, 'error');
  }
}

async function editQuestion(examId, question) {
  const text = prompt('Question', question.question_text);
  if (text === null) return;
  const optionA = prompt('Option A', question.option_a);
  if (optionA === null) return;
  const optionB = prompt('Option B', question.option_b);
  if (optionB === null) return;
  const optionC = prompt('Option C', question.option_c);
  if (optionC === null) return;
  const optionD = prompt('Option D', question.option_d);
  if (optionD === null) return;
  const correct = prompt('Correct option (A-D)', question.correct_option);
  if (correct === null) return;
  const marks = prompt('Marks', String(question.marks));
  if (marks === null) return;
  try {
    await apiRequest(`/questions/exam/${examId}/${question.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        question_text: text,
        option_a: optionA,
        option_b: optionB,
        option_c: optionC,
        option_d: optionD,
        correct_option: correct.toUpperCase(),
        marks: Number(marks)
      })
    });
    await loadQuestions(examId);
  } catch (error) {
    showMessage('message', error.message, 'error');
  }
}

async function deleteQuestion(examId, questionId) {
  if (!confirm('Delete this question?')) return;
  try {
    await apiRequest(`/questions/exam/${examId}/${questionId}`, { method: 'DELETE' });
    await loadQuestions(examId);
  } catch (error) {
    showMessage('message', error.message, 'error');
  }
}

initializeTeacherPage();
