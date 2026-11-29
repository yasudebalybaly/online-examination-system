# Non-Functional Requirements

| ID | Requirement | Target |
|---|---|---|
| NFR-01 | Passwords shall never be stored in plain text and shall use a salted adaptive hash. | bcrypt or Argon2 |
| NFR-02 | Every protected route and data endpoint shall require authentication. | 100% of protected routes |
| NFR-03 | Teacher and Student role authorization shall be enforced on the server. | 100% of role actions |
| NFR-04 | One Student shall not access another Student's results. | 100% of result endpoints |
| NFR-05 | User-supplied database values shall use parameterized statements. | 100% of data queries |
| NFR-06 | Sensitive configuration shall not be hardcoded or committed. | Environment configuration |
| NFR-07 | Sessions shall expire after inactivity and logout shall invalidate the server session. | Proposed policy |
| NFR-08 | Stored submitted answers shall match selections at submission time. | 100% of submitted attempts |
| NFR-09 | Account and examination data shall remain unchanged after service restart. | Persistence test |
| NFR-10 | Invalid input shall not crash or raise an unhandled exception. | All forms and endpoints |
| NFR-11 | Database constraints shall prevent duplicate attempts and submissions. | Unique examination/student constraint |
| NFR-12 | Login shall return the dashboard within the proposed time target. | Proposed performance target |
| NFR-13 | Student examination lists for up to 50 Published examinations shall meet the proposed time target. | Up to 50 exams |
| NFR-14 | Attempt pages for up to 50 questions shall meet the proposed time target. | Up to 50 questions |
| NFR-15 | Saving and confirming an answer shall meet the proposed time target. | One answer |
| NFR-16 | Submitting, evaluating and displaying an attempt of up to 50 questions shall meet the proposed time target. | Up to 50 questions |
| NFR-17 | Teacher results for up to 100 attempts shall meet the proposed time target. | Up to 100 attempts |
| NFR-18 | Labels, buttons and messages shall be understandable plain English. | Core tasks usable |
| NFR-19 | Navigation shall be consistent and provide a role-dashboard link. | Every page |
| NFR-20 | Forms shall show understandable field-level validation messages. | Related field and rule |
| NFR-21 | Examination instructions shall precede the attempt and timer remain visible. | Attempt screen |
| NFR-22 | Application code shall use separate modules and keep business logic out of templates. | Modular structure |
| NFR-23 | Code identifiers shall be meaningful and naming conventions consistent. | Source review |
| NFR-24 | Common validation, authorization, database and grading logic shall be reusable. | Shared modules |
| NFR-25 | The project shall follow consistent coding conventions and tooling where available. | Group convention |
| NFR-26 | The application shall work in the latest two stable Chrome, Edge and Firefox versions. | Desktop browsers |
| NFR-27 | Layout shall remain usable at 1024, 1366 and 1920 pixels without unreachable controls. | Three viewport widths |
