# Git Collaboration Strategy

## Repository Status
No Git repository exists in the inspected workspace root. The team should verify a repository location and obtain group approval before initializing or linking GitHub.

No GitHub username or repository URL is invented in this document.

## Branches
- `main`: stable, reviewed and deliverable-ready code.
- `develop`: integration branch for approved features before release.
- `feature/<short-name>`: new system feature.
- `fix/<issue-id>-<short-name>`: reproducible defect fix.
- `docs/<deliverable-or-topic>`: documentation.
- `test/<scope>`: testing infrastructure or test additions.

Feature, fix, documentation and test branches should be created from `develop`. The `main` branch should receive only reviewed changes prepared for a project milestone.

Suggested branch names:
- `feature/authentication`
- `feature/examination-management`
- `feature/question-management`
- `feature/examination-attempt`
- `feature/result-calculation`
- `test/integration-tests`
- `fix/duplicate-submission`

## Commit Convention
Use a concise imperative subject:

`feat: add teacher examination creation`

Prefixes may include `feat`, `fix`, `docs`, `test`, `refactor` and `chore`. Reference a GitHub issue when applicable.

## Pull Requests
Each meaningful change uses a focused pull request:
1. Link or include the issue.
2. State the SRS requirement or design item.
3. Summarize files changed.
4. Record testing performed.
5. Request at least one peer review.
6. Resolve findings and rerun checks.
7. Merge only after acceptance.

Merge rules:
- Prefer merging pull requests into `develop` after peer review.
- Merge `develop` into `main` only for a reviewed deliverable or stable milestone.
- Do not force-push reviewed branches.
- Use required checks where enabled by GitHub.

## Code Review
The author should not approve their own change. A reviewer must check scope, security, role authorization, parameterized SQL, input validation and tests.

## Issue Tracking
Use the bug and feature templates. Track priority and severity separately. Link pull requests to issues and document evidence.

## Conflict Resolution
- Rebase or merge the current `main` before finalizing a pull request.
- Resolve conflicts locally and rerun tests.
- Do not silently discard another member's changes.
- Escalate unresolved ownership or design conflicts in a team meeting and record the decision.

## Individual Contributions
Actual contributions must be evidenced by GitHub commit authorship, pull-request authorship/review and meeting records. No commit or code review is claimed for a member in this document.

## Proposed Responsibilities
The following are planned responsibilities and are not claims of completed work:

| Member | Planned Responsibility |
|---|---|
| Muhammad Yasir | Project coordination, repository process, integration review and primary deliverable coordination |
| Ghulam Mujtaba | Backend, database or API feature work, to be confirmed by issue assignment |
| Abdul Baseer | Frontend, documentation or testing work, to be confirmed by issue assignment |

Final responsibility must follow assigned GitHub Issues and actual repository evidence.
