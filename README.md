# Online Examination System

## Project Overview
The Online Examination System is a web-based examination platform developed for the Software Quality Engineering semester project at Sukkur IBA University. It supports teacher and student roles, timed assessments, objective question grading and teacher-reviewed subjective answers.

## Problem Statement
Manual examination administration can make question distribution, answer collection and marking slow or inconsistent. This project provides a role-based web system for creating, taking and reviewing online examinations.

## Current Project Status
The current workspace contains a working web application and project documentation. Automated tests cover supported API workflows. A limited manual browser smoke check verified the teacher publish redirect and student exam-key workflow; comprehensive browser acceptance testing remains pending.

**Project Leader:** Muhammad Yasir
**Project Group:** Muhammad Yasir, Ghulam Mujtaba, Abdul Baseer

## Official Deliverables
This project follows the instructor-defined nine deliverables listed in [documentation/00_OFFICIAL_DELIVERABLES.md](documentation/00_OFFICIAL_DELIVERABLES.md). The project is maintained as a three-member collaboration; individual ownership and contribution evidence must be recorded in `documentation/team/contribution-record.csv` and supported by GitHub history.

## Objectives
- Provide role-based access for teachers and students.
- Support creation, publishing and closing of examinations.
- Prevent duplicate student attempts.
- Automatically grade objective questions and support teacher grading for subjective answers.
- Demonstrate software quality planning and testing practices.

## Features
- Teacher and student registration and login
- JWT-based authentication and role authorization
- Examination creation and publishing
- Course and creator attribution on examinations
- Teacher-entered, unique exam keys required for students to start an attempt
- Multiple-choice, true/false, fill-in-the-blank and subjective question management
- Timed student examination attempts
- Automatic marking and pass/fail generation
- SQLite persistence
- Server-side attempt deadlines and automatic timeout finalization
- Persisted in-examination answers
- Teacher examination/question editing, closing and result summaries
- Teacher-controlled release of per-type scores and subjective feedback
- Teacher exam deletion, with associated questions, attempts, saved answers and results removed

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

The latest recorded `npm test` run passed 18 of 18 suites and 73 of 73 tests (0 snapshots, 20.461 seconds) on 30 November 2026. Refer to `tests/evidence/test-execution-report.md` and `tests/evidence/jest-test-run.log`. Other commands should be treated as available scripts, not as evidence of having been executed.

## Project Scope
The implementation supports multiple-choice, true/false, fill-in-the-blank and teacher-graded subjective questions. Each examination records its course and creator, and a teacher-entered unique key is required to start a student attempt. Fill-in-the-blank grading uses case-insensitive, whitespace-normalized matching. Deleting an examination permanently removes its associated questions, attempts, saved answers and results after teacher confirmation. Mixed question types and exam-key access are implementation extensions not yet reflected in the approved MCQ-focused SRS/RTM. AI proctoring, video proctoring, payments, automated essay evaluation and mobile applications are excluded.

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
The verified workspace branch is `feature/interface-redesign`, tracking the `origin` remote. This workspace has uncommitted changes; review them before creating a commit or pull request. Issue templates and a pull-request template are present, but individual reviews and contributions must be supported by repository evidence.

## SQE Activities
The `documentation` directory contains the project proposal, SRS, design, SQA plan, testing materials, defect process and quality metrics. The latest automated test result is recorded in `tests/evidence/`; requirements coverage, browser testing and UAT are still pending evidence.

## Group Collaboration
- Team: Muhammad Yasir, Ghulam Mujtaba, Abdul Baseer
- Workflow: GitHub issues, feature branches, pull requests and member code review
- Evidence location: `documentation/team/`
- Test evidence: `tests/evidence/`
- Individual contributions: no assignments or achievements are claimed until supported by repository or meeting evidence

## Test Execution Status
The recorded Jest result is automated API/service evidence. A limited manual browser smoke check is documented in `tests/evidence/test-execution-report.md`; comprehensive browser workflows, responsive testing and UAT remain pending evidence.
