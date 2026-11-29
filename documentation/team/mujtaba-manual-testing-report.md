\# Manual Testing and Execution Report



\*\*Tester:\*\* Ghulam Mujtaba

\*\*Project:\*\* Online Examination System

\*\*Date:\*\* 29 November 2026

\*\*Testing Type:\*\* Manual Functional and System Testing





\## 1. Objective



The objective was to manually test the main Teacher and Student functionalities and verify that the application works as expected.





\## 2. Testing Environment



\- Operating System: Windows 10

\- Browser: Google Chrome

\- Application: Online Examination System

\- Backend: Node.js and Express

\- Database: SQLite





\## 3. Test Execution Results



| Test ID | Scenario             | Expected Result         | Actual Result                                  | Status | Evidence |

| ------- | -------------------- | ----------------------- | ---------------------------------------------- | ------ | -------- |

| MT-01   | Application loading  | Login page loads        | Login page loaded successfully.                | PASS   | PMT-01   |

| MT-02   | Teacher login        | Dashboard opens         | Teacher dashboard opened successfully.         | PASS   | PMT-02   |

| MT-03   | Invalid login        | Login rejected          | Invalid credentials were rejected.             | PASS   | PMT-03   |

| MT-04   | Create examination   | Examination created     | Examination was created successfully.          | PASS   | PMT-04   |

| MT-05   | Add MCQ              | Question saved          | MCQ was added successfully.                    | PASS   | PMT-05   |

| MT-06   | Publish examination  | Examination published   | Examination was published successfully.        | PASS   | PMT-06   |

| MT-07   | Student login        | Dashboard opens         | Student dashboard opened successfully.         | PASS   | PMT-07   |

| MT-08   | View published exams | Exam listed             | Published examination was displayed.           | PASS   | PMT-08   |

| MT-09   | Attempt examination  | Answers accepted        | Student successfully answered questions.       | PASS   | PMT-09   |

| MT-10   | Submit examination   | Submission recorded     | Examination was submitted successfully.        | PASS   | PMT-10   |

| MT-11   | View result          | Result displayed        | Examination result was displayed.              | PASS   | PMT-11   |

| MT-12   | Role-based access    | Access denied           | Student access to teacher features was denied. | PASS   | PMT-12   |

| MT-13   | Invalid form         | Validation displayed    | Validation messages were displayed.            | PASS   | PMT-13   |

| MT-14   | Logout protection    | Protected access denied | Protected pages required login after logout.   | PASS   | PMT-14   |





\## 4. Test Summary



\- Total Test Cases: 14

\- Passed: 14

\- Failed: 0

\- Blocked: 0



All 14 test cases passed successfully.





\## 5. Defects Observed



No defects were observed during the executed test cases. All tested functionalities worked as expected.





\## 6. Conclusion



Manual testing was completed successfully for the major Teacher and Student functionalities. All 14 test cases passed with no failures or blocked tests. The application performed as expected during the executed tests.

