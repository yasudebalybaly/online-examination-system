# UI Design

## Visual Direction
- Professional white surfaces on a light educational background.
- Primary blue for actions and navigation.
- Red for destructive actions and errors.
- Green for successful states.
- Arial or a native sans-serif font for consistency.

## Accessibility
- Labels associated with form controls.
- Descriptive button text.
- Validation messages and status text.
- Keyboard-operable form controls.
- Responsive single-column layouts on small screens.

## Pages
Landing, login, registration, teacher dashboard, student dashboard, examination creation, question management, timed examination, result and profile.

## Page Specifications

### 1. Login Page
- **Purpose:** Authenticate a registered user.
- **User:** Visitor.
- **Components:** Project name, email field, password field, login button, registration link.
- **Actions:** Submit credentials; navigate to role dashboard after successful authentication.
- **Validation:** Required fields, valid email format and server authentication errors.

### 2. Registration Page
- **Purpose:** Create a Student account or the permitted Teacher account.
- **User:** Visitor.
- **Components:** Name, email, password, confirmation password and permitted role/account-creation control.
- **Actions:** Submit registration; return to login.
- **Validation:** Required fields, password length/confirmation, duplicate email and open A-01 teacher-account rule.

### 3. Teacher Dashboard
- **Purpose:** Summarize and manage examinations.
- **User:** Teacher.
- **Components:** Navigation, statistics, examination table/cards and create-exam button.
- **Actions:** Create, open, manage, publish or close an examination.
- **Validation:** Server shows authorization and status errors.

### 4. Student Dashboard
- **Purpose:** Show published examinations available to the student.
- **User:** Student.
- **Components:** Available-exam cards and attempt/result status.
- **Actions:** View details, start examination or view result.
- **Validation:** Hide or disable already attempted exams according to the final SRS.

### 5. Create Examination Page
- **Purpose:** Enter examination metadata.
- **User:** Teacher.
- **Components:** Title, description, duration, passing marks, dates and save/publish actions.
- **Actions:** Save draft or proceed to question management.
- **Validation:** Required title, positive duration and passing marks within total marks.

### 6. Question Management Page
- **Purpose:** Add, review and manage MCQ questions and options.
- **User:** Teacher.
- **Components:** Question editor, 2–6 option inputs, correct-option selector, marks field and question list.
- **Actions:** Add, edit or remove question or option.
- **Validation:** Blank question/options, 2–6 option count, exactly one correct option and positive marks.

### 7. Examination Details Page
- **Purpose:** Review examination metadata and availability before attempting.
- **User:** Student.
- **Components:** Title, description, duration, passing marks and start action.
- **Actions:** Start attempt or return to dashboard.
- **Validation:** Published status, availability window and duplicate-attempt warning.

### 8. Examination Attempt Page
- **Purpose:** Answer timed MCQ questions.
- **User:** Student.
- **Components:** Persistent header, server-authoritative remaining-time display, question cards and radio options.
- **Actions:** Select answers, submit and confirm submission.
- **Validation:** Browser warning is supplementary; the server validates attempt status and submission deadline.

### 9. Examination Result Page
- **Purpose:** Show the authenticated student's result.
- **User:** Student.
- **Components:** Marks, percentage, pass/fail status, submission time and review navigation.
- **Actions:** Return to dashboard.
- **Validation:** No unauthorized attempt/result access.

### 10. Teacher Examination Results Page
- **Purpose:** Review aggregate and individual examination results.
- **User:** Teacher.
- **Components:** Attempt summary table, obtained marks, percentage and pass/fail status.
- **Actions:** Filter or open an allowed examination.
- **Validation:** Restrict to examinations owned by the teacher.
