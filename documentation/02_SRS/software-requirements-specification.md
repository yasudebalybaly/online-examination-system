# Software Requirements Specification

## 1. Introduction
The Online Examination System allows teachers to manage MCQ examinations and students to complete published assessments.

## 2. Scope
This release provides registration, login, role authorization, examination lifecycle management, MCQ administration, duplicate-attempt prevention, automated grading and result display.

## 3. User Roles
- **Teacher:** Creates examinations and questions, publishes/closes examinations.
- **Student:** Starts one attempt for a published examination and views results.

## 4. Functional Requirements
The approved functional requirement set contains 42 requirements: FR-01 through FR-42.
The complete requirement text is maintained in `documentation/02_SRS/functional-requirements.md` and `requirements-traceability-matrix.csv`.

## 4.1 Functional Requirement Areas
- Registration and authentication: FR-01 through FR-08
- Dashboards and examination management: FR-09 through FR-18
- Examination details and question management: FR-19 through FR-25
- Student attempts and submission: FR-26 through FR-33
- Automatic grading and result storage: FR-34 through FR-38
- Result visibility and error handling: FR-39 through FR-42

## 5. Constraints
- Only HTML, CSS, vanilla JavaScript, Node.js, Express.js and SQLite are used.
- Correct answers are excluded from student-facing examination APIs.
- Passwords are stored as bcrypt hashes.

## 6. Non-Functional Requirements
The approved non-functional requirement set contains 27 requirements: NFR-01 through NFR-27.
The complete requirement text and targets are maintained in `documentation/02_SRS/non-functional-requirements.md` and `requirements-traceability-matrix.csv`.

## 6. Supporting Documents
Functional and non-functional requirements, use cases and acceptance criteria are maintained in separate files.
