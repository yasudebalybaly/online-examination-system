# Use Case Diagram

## Source Consistency Notice
The workspace currently contains only UC-001–UC-005 in `documentation/02_SRS/use-cases.md`, while this design task requires UC-01–UC-13 coverage. The final numbering must be reconciled with the instructor-approved SRS before implementation.

```mermaid
flowchart LR
  Visitor((Visitor))
  Teacher((Teacher))
  Student((Student))
  System((System))

  subgraph UCases[Online Examination System]
    UC01[Student Registration]
    UC02[Teacher Registration or Account Creation]
    UC03[Login]
    UC04[Manage Examinations]
    UC05[Create Examination]
    UC06[Manage Questions]
    UC07[Publish Examination]
    UC08[Close Examination]
    UC09[View Examination Details]
    UC10[Attempt Examination]
    UC11[Submit Examination]
    UC12[Automatic Timeout Submission]
    UC13[Calculate and View Results]
  end

  Visitor --> UC01
  Visitor --> UC02
  Visitor --> UC03
  Teacher --> UC03
  Teacher --> UC04
  Teacher --> UC05
  Teacher --> UC06
  Teacher --> UC07
  Teacher --> UC08
  Student --> UC03
  Student --> UC09
  Student --> UC10
  Student --> UC11
  Student --> UC13
  System --> UC12
  System --> UC13

  UC04 -. includes .-> UC05
  UC04 -. includes .-> UC06
  UC04 -. includes .-> UC07
  UC04 -. includes .-> UC08
  UC10 -. includes .-> UC09
  UC11 -. triggers .-> UC13
  UC12 -. triggers .-> UC13
```

## UC-01 to UC-13 Design Mapping
| UC | Design Use Case | Primary Actor |
|---|---|---|
| UC-01 | Student Registration | Visitor |
| UC-02 | Teacher Registration or controlled account creation | Visitor or authorized process |
| UC-03 | Login | Visitor, Teacher or Student |
| UC-04 | Manage Examinations | Teacher |
| UC-05 | Create Examination | Teacher |
| UC-06 | Manage Questions | Teacher |
| UC-07 | Publish Examination | Teacher |
| UC-08 | Close Examination | Teacher |
| UC-09 | View Examination Details | Student |
| UC-10 | Attempt Examination | Student |
| UC-11 | Submit Examination | Student |
| UC-12 | Automatically submit after timeout | System |
| UC-13 | Calculate and display results | System, Student or Teacher |

## Existing SRS Cross-Reference
- Existing UC-001 registration aligns with UC-01 and proposed UC-02.
- Existing UC-002 examination management aligns with UC-04 to UC-08.
- Existing UC-003 and UC-004 align with UC-09 to UC-12.
- Existing UC-005 aligns with UC-13.

## Actor Interactions
- **Visitor:** registers or logs in.
- **Teacher:** manages examinations and questions and reviews examination results.
- **Student:** views and attempts examinations and views their own result.
- **System:** finalizes timeout attempts and calculates results.
