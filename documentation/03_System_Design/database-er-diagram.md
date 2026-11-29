# Database ER Diagram

```mermaid
erDiagram
  USERS ||--o{ EXAMINATIONS : creates
  USERS ||--o{ ATTEMPTS : starts
  EXAMINATIONS ||--o{ QUESTIONS : contains
  EXAMINATIONS ||--o{ ATTEMPTS : receives
  QUESTIONS ||--o{ OPTIONS : provides
  OPTIONS }o--o| QUESTIONS : correct_option
  QUESTIONS ||--o{ ANSWERS : answered_by
  ATTEMPTS ||--o{ ANSWERS : stores
  ATTEMPTS ||--|| RESULTS : produces

  USERS {
    integer id PK
    text name
    text email UK
    text password_hash
    text role
  }
  EXAMINATIONS {
    integer id PK
    integer teacher_id FK
    text title
    text description
    integer duration_minutes
    real passing_marks
    text status
    datetime start_time
    datetime end_time
  }
  QUESTIONS {
    integer id PK
    integer examination_id FK
    text question_text
    integer correct_option_id FK
    real marks
  }
  OPTIONS {
    integer id PK
    integer question_id FK
    text option_text
    integer option_order
  }
  ATTEMPTS {
    integer id PK
    integer examination_id FK
    integer student_id FK
    datetime started_at
    datetime due_end_time
    datetime submitted_at
    text status
  }
  ANSWERS {
    integer id PK
    integer attempt_id FK
    integer question_id FK
    integer selected_option_id FK
  }
  RESULTS {
    integer id PK
    integer attempt_id FK UK
    real obtained_marks
    real total_marks
    real percentage
    integer passed
    datetime generated_at
  }
```
