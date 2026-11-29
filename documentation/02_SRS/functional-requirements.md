# Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | The system shall allow a visitor to register as a Student by entering full name, email address, password, and password confirmation. | High |
| FR-02 | The system shall allow a visitor to create a Teacher account according to registration policy A-01. | High |
| FR-03 | The system shall validate every registration form before creating an account. | High |
| FR-04 | The system shall authenticate a registered user and open the role-appropriate dashboard. | High |
| FR-05 | The system shall deny incorrect credentials and display only the generic invalid-credentials message. | High |
| FR-06 | The system shall allow a logged-in user to log out. | High |
| FR-07 | The system shall require the proposed password policy and store only salted password hashes. | High |
| FR-08 | The system shall enforce Teacher and Student feature authorization on the server. | High |
| FR-09 | The Teacher dashboard shall list only examinations created by that Teacher. | High |
| FR-10 | The Student dashboard shall list available Published examinations and attempted examinations. | High |
| FR-11 | The system shall allow a Teacher to create an examination. | High |
| FR-12 | The system shall validate title, duration and passing marks. | High |
| FR-13 | The system shall allow editing an own Draft examination. | High |
| FR-14 | The system shall store duration and passing marks for timer and pass/fail use. | High |
| FR-15 | The system shall publish an own Draft examination only when publication rules are satisfied. | High |
| FR-16 | The system shall allow a Teacher to close an own Published examination. | High |
| FR-17 | The system shall list and allow starting only Published examinations. | High |
| FR-18 | The system shall restrict examination management to the Teacher that owns it. | High |
| FR-19 | The system shall show Student examination details before an attempt starts. | High |
| FR-20 | The system shall allow a Teacher to add MCQ questions to an own Draft examination. | High |
| FR-21 | The system shall require exactly one correct option per question. | High |
| FR-22 | The system shall store positive whole-number question marks with default 1. | High |
| FR-23 | The system shall allow editing a question in an own Draft examination. | High |
| FR-24 | The system shall allow deleting a question after confirmation in an own Draft examination. | High |
| FR-25 | The system shall reject invalid question statements, options or marks. | High |
| FR-26 | The system shall allow a Student to start a Published examination only without an earlier attempt. | High |
| FR-27 | The system shall display title, questions, options and remaining time. | High |
| FR-28 | The system shall allow selecting and changing one option per question. | High |
| FR-29 | The system shall display remaining time calculated from the server due end time. | High |
| FR-30 | The system shall confirm submission and show unanswered questions. | High |
| FR-31 | The system shall automatically submit an in-progress attempt at zero remaining time. | High |
| FR-32 | The system shall allow only one attempt and one submission per Student per examination. | High |
| FR-33 | The system shall reject unauthorized, unauthenticated, owner-invalid or late submissions. | High |
| FR-34 | The system shall compare selected options with correct options without teacher action. | High |
| FR-35 | The system shall calculate obtained marks from correctly answered questions. | High |
| FR-36 | The system shall calculate percentage and round to two decimal places. | High |
| FR-37 | The system shall set Pass or Fail using examination passing marks. | High |
| FR-38 | The system shall persist final answers, marks, percentage, status and submission type. | High |
| FR-39 | The system shall allow a Student to view own submitted examination results. | High |
| FR-40 | The system shall deny a Student access to another student's result. | High |
| FR-41 | The system shall allow a Teacher to view own examination attempt lists and summaries. | High |
| FR-42 | The system shall handle invalid input and database or unexpected errors safely. | High |
