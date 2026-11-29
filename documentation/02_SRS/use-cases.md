# Use Cases

## UC-001 Register
**Actors:** Student or Teacher
**Precondition:** User is not registered.
**Flow:** Submit details, system validates and creates a hashed-password account.

## UC-002 Manage Examination
**Actor:** Teacher
**Flow:** Create examination, add MCQ questions, publish or close it.

## UC-003 Start Attempt
**Actor:** Student
**Precondition:** Examination is published and no attempt exists.
**Flow:** Student starts an attempt and receives the examination questions.

## UC-004 Submit Examination
**Actor:** Student
**Flow:** Select answers, submit once, receive generated result.

## UC-005 View Results
**Actor:** Student
**Flow:** System retrieves results owned by the authenticated student.
