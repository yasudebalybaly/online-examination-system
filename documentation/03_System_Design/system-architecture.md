# System Architecture

## Deliverable 3 Scope
This document defines the planned software design for Deliverable 3. It is a design specification, not evidence of a completed implementation.

## Architecture
The application follows a modular three-layer architecture:
1. **Presentation:** HTML, CSS and vanilla JavaScript.
2. **Application:** Node.js, Express routes, controllers, middleware and services.
3. **Data:** SQLite tables accessed through parameterized SQL.

## Data Flow
Browser UI -> REST API -> Controller -> Service/Model -> SQLite -> JSON response -> UI

## Separation of Concerns
- Routes map HTTP methods to controllers.
- Controllers coordinate requests and responses.
- Services implement authentication, examination and grading behavior.
- Models perform database operations.
- Middleware verifies authentication, roles and errors.

## System Overview
The Online Examination System is a client-server web application for teachers and students. Teachers create, configure and publish MCQ examinations. Students view published examinations, start one attempt and submit answers. The server calculates the permanent result after submission or timeout.

## Architecture Style
The selected style is a modular client-server architecture with presentation, application and data layers. It is suitable because the group can divide work among frontend, API and database modules while retaining a single source of truth in SQLite.

## Client-Server Architecture
- The browser sends REST-style HTTP requests.
- Express validates authorization and executes application modules.
- SQLite persists users, examinations, questions, options, attempts, answers and results.
- JSON responses update the HTML interface.

## Presentation Layer
HTML defines accessible pages, CSS provides consistent responsive styling and vanilla JavaScript calls the backend API and displays validation responses.

Responsibilities:
- Login and registration forms.
- Teacher and student dashboards.
- Examination creation and question management interfaces.
- Examination attempt interface.
- Result views.
- Input feedback and navigation.

## Application Layer
- Express server and route definitions.
- Authentication module: credentials and secure session/token handling.
- Authorization middleware: role and ownership checks.
- Examination module: creation, status and publication.
- Question/option module: MCQ content management.
- Attempt module: creation, answer storage and duplicate prevention.
- Result module: permanent score retrieval.
- Grading service: server-side mark and pass/fail calculation.
- Timeout finalization service: scheduled or requested background check.

## Data Layer
SQLite stores committed application state. Database access functions use parameterized SQL and foreign-key constraints. The database enforces unique emails and unique student-examination attempts.

## Communication
```mermaid
flowchart LR
  subgraph Presentation[Presentation Layer]
    UI[HTML, CSS and JavaScript]
  end
  subgraph Application[Application Layer]
    API[Express REST API]
    Auth[Authentication and Authorization]
    Exam[Examination Module]
    Question[Question and Option Module]
    Attempt[Attempt Module]
    Grade[Grading and Timeout Finalization]
  end
  subgraph Data[Data Layer]
    DB[(SQLite Database)]
  end
  UI -->|HTTP, JSON| API
  API --> Auth
  API --> Exam
  API --> Question
  API --> Attempt
  Attempt --> Grade
  Auth --> DB
  Exam --> DB
  Question --> DB
  Attempt --> DB
  Grade --> DB
```

Each boundary is a responsibility boundary rather than an external network dependency. Components communicate by module calls and parameterized data access.

## Authentication and Authorization Flow
1. Visitor submits registration or login data.
2. The server validates input and role.
3. Passwords are compared or stored using salted password hashing.
4. A session or signed token identifies the authenticated user.
5. Protected routes require authentication.
6. Teacher routes additionally require the Teacher role and examination ownership where applicable.
7. Student routes require the Student role and restrict data to the owning student.

## Examination Attempt and Submission Flow
1. Student requests a published examination.
2. The server verifies availability and absence of an existing attempt.
3. It atomically creates one attempt and stores a server-calculated end time.
4. The browser renders questions and options without revealing correct answers.
5. The student submits answers or a timeout finalizer submits/locks the attempt.
6. The server saves answers and prevents a second finalization.
7. The grading service creates the permanent result.

## Automatic Result Calculation Flow
The server reads the attempt answers and question correct-option references, adds the marks for correct answers and calculates percentage and pass status using the examination passing marks. The browser must not calculate or self-report the authoritative result.

## Security Considerations
- Never store plain-text passwords.
- Validate input on every relevant endpoint.
- Use parameterized SQL.
- Enable SQLite foreign-key enforcement.
- Hide correct options from unauthenticated and student-facing examination responses.
- Authorize teacher and student operations at the server.
- Protect against duplicate submissions and repeated finalization.
- Use environment variables for secrets and configuration.

## Architecture Limitations
- SQLite is intended for a semester-scale deployment and may require migration for high concurrency.
- A browser timer is supplementary; the server end time is authoritative.
- A single application process needs a scheduled timeout worker or equivalent finalization mechanism.
- The design does not include video proctoring, AI monitoring or payments.
