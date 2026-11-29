# Online Examination System

## Project Overview
The Online Examination System is a web-based MCQ examination platform developed for the Software Quality Engineering semester project at Sukkur IBA University. It supports controlled teacher and student roles, examination management and automated scoring.

## Problem Statement
Manual examination administration can make question distribution, answer collection and marking slow or inconsistent. This project proposes a web-based system that applies role-based access and server-side automatic grading to a focused MCQ examination scope.

## Current Project Status
**Deliverable 3 — Software Design and GitHub is in progress in documentation.**

The current workspace is a design and repository-preparation foundation. A full working application is not claimed by this deliverable. The static UI prototype pages are wireframes and contain no authentication or database functionality.

**Project Leader:** Muhammad Yasir
**Project Group:** Muhammad Yasir, Ghulam Mujtaba, Abdul Baseer

## Official Deliverables
This project follows the instructor-defined nine deliverables listed in [documentation/00_OFFICIAL_DELIVERABLES.md](documentation/00_OFFICIAL_DELIVERABLES.md). The project is maintained as a three-member collaboration; individual ownership and contribution evidence must be recorded in `documentation/team/contribution-record.csv` and supported by GitHub history.

## Objectives
- Provide role-based access for teachers and students.
- Support creation, publishing and closing of MCQ examinations.
- Prevent duplicate student attempts.
- Generate objective, automatically graded results.
- Demonstrate software quality planning and testing practices.

## Features
- Teacher and student registration and login
- JWT-based authentication and role authorization
- Examination creation and publishing
- MCQ question management
- Timed student examination attempts
- Automatic marking and pass/fail generation
- SQLite persistence
- Server-side attempt deadlines and automatic timeout finalization
- Persisted in-examination answers
- Teacher examination/question editing, closing and result summaries

## Technology Stack
- HTML5, CSS3 and Vanilla JavaScript
- Node.js and Express.js
- SQLite through better-sqlite3
- bcryptjs and JSON Web Tokens
- Jest and Supertest
- Git and GitHub

## Folder Structure
The following project directories currently exist:

```text
.github/
  ISSUE_TEMPLATE/
backend/
  config/
  controllers/
  database/
  middleware/
  models/
  routes/
  services/
  utils/
documentation/
  01_Project_Proposal/
  02_SRS/
  03_System_Design/
  04_SQA_Plan/
  05_Testing/
  06_Defect_Management/
  07_Quality_Metrics/
  08_Final_Report/
  09_Final_Demonstration/
  team/
frontend/
  assets/
  css/
  js/
tests/
  evidence/
  fixtures/
  integration/
  system/
  unit/
```

## Requirements
- Node.js 18 or newer
- npm

## Setup
**Implementation-dependent setup is pending final environment review.**

1. Install Node.js 18 or newer and npm.
2. Run `npm install`.
3. Copy `.env.example` to `.env`; this file is intentionally ignored by Git.
4. Set a local `JWT_SECRET`, database paths and optional seed password variables.
   The optional `ATTEMPT_WORKER_INTERVAL_MS` controls expired-attempt polling and defaults to 5000 ms.
5. Initialize or seed the database using the project scripts only after reviewing them.
6. Start the application with `npm start`.
7. Open `http://localhost:3000` if the configured port is unchanged.

Do not commit `.env`, real JWT secrets or local SQLite database files.

## Running Tests
The repository prepares the following testing commands:

- `npm test`
- `npm run test:unit`
- `npm run test:integration`
- `npm run test:system`
- `npm run test:coverage`

These commands describe intended test execution. Final test execution evidence should be attached to the test report and screenshots after the team runs them in a controlled environment.

## Project Scope
The first release is limited to MCQ examinations. AI proctoring, video proctoring, payments, essay evaluation and mobile applications are excluded.

## System Design Documentation
- `documentation/03_System_Design/system-architecture.md`
- `documentation/03_System_Design/database-design.md`
- `documentation/03_System_Design/database-er-diagram.md`
- `documentation/03_System_Design/use-case-diagram.md`
- `documentation/03_System_Design/ui-design.md`
- `documentation/03_System_Design/ui-prototypes/`
- `documentation/03_System_Design/design-decisions.md`
- `documentation/03_System_Design/git-collaboration-strategy.md`

Open the static prototype README for browser viewing instructions.

## GitHub Repository Status
The workspace is a local Git repository.

- Current branch: `main`
- Commits: none have been made
- GitHub remote: not configured
- GitHub push status: no files have been pushed to GitHub

The GitHub issue templates and pull request template are prepared. Actual branches, issues, commits, reviews and publication must be created by the three-member team.

## SQE Activities
The `documentation` directory contains the project proposal, SRS, design, SQA plan, testing templates, defect process and quality metrics templates. Metrics and actual test evidence must be completed only after execution.

## Group Collaboration
- Team: Muhammad Yasir, Ghulam Mujtaba, Abdul Baseer
- Workflow: GitHub issues, feature branches, pull requests and member code review
- Evidence location: `documentation/team/`
- Test evidence: `tests/evidence/`
- Individual contributions: no assignments or achievements are claimed until supported by repository or meeting evidence

## Test Execution Status
No final or instructor-acceptance test result is claimed in this setup document. Test execution and evidence will be recorded only after the team performs and reviews the tests.
