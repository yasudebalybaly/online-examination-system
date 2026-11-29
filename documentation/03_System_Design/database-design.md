# Database Design

## Deliverable 3 Scope
This design is the database specification for the approved MCQ project scope. It is not an implementation-completion report.

## Entities
- **Users**: account identity, salted password hash and role.
- **Examinations**: examination metadata, duration, passing marks and lifecycle status.
- **Questions**: the prompt and marks belonging to an examination.
- **Options**: 2–6 selectable answers for a question, exactly one identified as correct.
- **Attempts**: one attempt by a student for an examination.
- **Answers**: the selected option for a question within an attempt.
- **Results**: permanent obtained marks, total marks, percentage and pass status.

## users
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PRIMARY KEY, generated |
| name | TEXT | NOT NULL |
| email | TEXT | NOT NULL, UNIQUE |
| password_hash | TEXT | NOT NULL; salted hash only |
| role | TEXT | NOT NULL; CHECK role IN ('Teacher','Student') |
| created_at | DATETIME | NOT NULL, default current timestamp |

## examinations
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PRIMARY KEY |
| teacher_id | INTEGER | NOT NULL, FOREIGN KEY users(id), ON DELETE RESTRICT |
| title | TEXT | NOT NULL |
| description | TEXT | NULL |
| duration_minutes | INTEGER | NOT NULL, CHECK greater than zero |
| passing_marks | REAL | NOT NULL, CHECK zero or greater |
| status | TEXT | NOT NULL, CHECK ('Draft','Published','Closed') |
| start_time | DATETIME | NULL |
| end_time | DATETIME | NULL |
| created_at | DATETIME | NOT NULL, default current timestamp |

## questions
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PRIMARY KEY |
| examination_id | INTEGER | NOT NULL, FOREIGN KEY examinations(id), ON DELETE CASCADE |
| question_text | TEXT | NOT NULL |
| correct_option_id | INTEGER | FOREIGN KEY options(id); NOT NULL after question options are finalized |
| marks | REAL | NOT NULL, CHECK greater than zero |

## options
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PRIMARY KEY |
| question_id | INTEGER | NOT NULL, FOREIGN KEY questions(id), ON DELETE CASCADE |
| option_text | TEXT | NOT NULL |
| option_order | INTEGER | NOT NULL, CHECK between 1 and 6 |
| UNIQUE(question_id, option_text) | | Prevent duplicate text within a question |
| UNIQUE(question_id, option_order) | | Keep one display position per option |

## attempts
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PRIMARY KEY |
| examination_id | INTEGER | NOT NULL, FOREIGN KEY examinations(id), ON DELETE CASCADE |
| student_id | INTEGER | NOT NULL, FOREIGN KEY users(id), ON DELETE CASCADE |
| started_at | DATETIME | NOT NULL |
| due_end_time | DATETIME | NOT NULL |
| submitted_at | DATETIME | NULL |
| status | TEXT | NOT NULL, CHECK ('InProgress','Submitted','Expired','Cancelled') |
| UNIQUE(examination_id, student_id) | | Enforces one attempt per student/examination |

## answers
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PRIMARY KEY |
| attempt_id | INTEGER | NOT NULL, FOREIGN KEY attempts(id), ON DELETE CASCADE |
| question_id | INTEGER | NOT NULL, FOREIGN KEY questions(id), ON DELETE CASCADE |
| selected_option_id | INTEGER | NULL or FOREIGN KEY options(id), ON DELETE RESTRICT |
| UNIQUE(attempt_id, question_id) | | One stored answer per question in an attempt |

## results
| Column | Type | Constraints |
|---|---|---|
| id | INTEGER | PRIMARY KEY |
| attempt_id | INTEGER | NOT NULL, UNIQUE, FOREIGN KEY attempts(id), ON DELETE CASCADE |
| obtained_marks | REAL | NOT NULL |
| total_marks | REAL | NOT NULL |
| percentage | REAL | NOT NULL, CHECK 0–100 |
| passed | BOOLEAN | NOT NULL |
| generated_at | DATETIME | NOT NULL |

## Relationships
- One Teacher creates zero or more examinations; one examination belongs to exactly one Teacher.
- An examination contains zero or more questions.
- One question belongs to exactly one examination and has 2–6 options.
- Exactly one option is marked as the correct option for a question.
- A Student creates at most one attempt for an examination.
- An attempt contains many answers and one result.
- One result belongs to exactly one submitted or timeout-finalized attempt.

Cardinalities are enforced with foreign keys and selected unique constraints.
- Foreign keys use restrictive or cascading deletion as appropriate.

## Integrity Rules
- Foreign-key enforcement must be enabled in SQLite.
- Every user email is unique.
- Duplicate attempts are prevented by `UNIQUE(examination_id, student_id)`.
- One answer row is allowed per attempt/question pair.
- One result is allowed per attempt.
- Correct options must belong to the same question as the question reference.
- Submitted answers must belong to the same examination as the attempt.
- SQL statements use parameter binding.
