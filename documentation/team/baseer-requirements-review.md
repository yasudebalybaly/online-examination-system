# Requirements Analysis and SRS Review

**Reviewer:** Abdul Baseer
**Project:** Online Examination System
**Review Date:** 29 November 2026
**Review Type:** Requirements and design consistency review

## 1. Review Objective

The objective of this review is to examine the Software Requirements Specification (SRS), requirements traceability, use cases, system design and available testing documentation. The review identifies inconsistencies, ambiguities and gaps that may affect implementation and verification.

## 2. Documents Reviewed

- Functional requirements
- Non-functional requirements
- Software Requirements Specification
- Use cases
- Acceptance criteria
- Requirements Traceability Matrix (RTM)
- Requirements test coverage review
- System design and database design
- Design consistency review
- Test plan and test cases
- Existing team contribution records

## 3. Review Findings

### Finding BR-01: Teacher Registration Policy Is Unresolved

**Related requirements:** FR-02

The functional requirements refer to registration policy A-01 for Teacher accounts. The design consistency review identifies public Teacher registration versus controlled or invitation-based creation as an unresolved decision.

**Impact:** The expected Teacher registration behavior is not sufficiently finalized.

**Recommendation:** Approve and document one Teacher registration policy before claiming complete compliance.

### Finding BR-02: Use Case Numbering and Coverage Inconsistency

**Related documents:** SRS use cases and system design

The workspace SRS documents UC-001 through UC-005, while the design consistency review refers to UC-01 through UC-13.

**Impact:** Requirements and design use cases cannot be mapped consistently.

**Recommendation:** Establish one authoritative use-case list and update the SRS, diagrams and traceability references accordingly.

### Finding BR-03: Database Design and Implementation Difference

**Related requirements:** Database design and FR-21

The database design describes seven entities, including a separate Options entity. The implemented database schema uses fixed option columns (`option_a`, `option_b`, `option_c`, and `option_d`) in the question structure.

**Impact:** The documented logical database design does not exactly represent the implemented schema.

**Recommendation:** Update the database design and ER diagram to reflect the actual implementation, or formally document the intended difference.

### Finding BR-04: RTM Summary Is Incomplete

**Related documents:** Master RTM and SRS RTM summary

The project identifies 42 functional requirements and 27 non-functional requirements. The SRS summary RTM contains selected requirements rather than all 69 requirement IDs.

**Impact:** Readers may mistake the summary for a complete requirements traceability record.

**Recommendation:** Clearly label the summary as partial and maintain the root-level master RTM as the authoritative traceability source.

### Finding BR-05: Misleading Unauthenticated Access Test Description

**Related requirement:** FR-20 and NFR-02

Test case IT-Q-01 describes checking that an MCQ is not exposed to unauthenticated users. However, its documented precondition and steps use a Teacher bearer token to add a question. This does not establish that unauthenticated question access is rejected.

**Impact:** The test description claims broader security coverage than its actual steps demonstrate.

**Recommendation:** Add a separate request without an authentication token and assert the expected unauthorized response. Correct the existing test description.

### Finding BR-06: Performance Requirements Lack Numeric Targets

**Related requirements:** NFR-12 through NFR-17

The performance requirements describe operations and input sizes but refer to proposed time targets without specifying measurable response-time limits.

**Impact:** Performance acceptance cannot be objectively determined.

**Recommendation:** Define measurable response-time thresholds and test conditions for each performance requirement.

### Finding BR-07: Session Expiry Policy Is Not Defined

**Related requirement:** NFR-07

The requirement refers to session expiry after inactivity and logout invalidation, but the target is described only as a proposed policy.

**Impact:** Session behavior cannot be fully verified against an agreed timeout.

**Recommendation:** Specify the inactivity period, token/session expiry behavior and logout invalidation expectations.

## 4. Existing Test Coverage Assessment

The requirements coverage review identifies 42 functional and 27 non-functional requirements.

It reports:
- 13 functional requirements adequately verified.
- Multiple requirements partially verified.
- Several requirements planned but not executed.
- Browser compatibility and responsive layout requirements not covered by the Jest suite.
- Database constraints and parameterized-query behavior not fully assertion-tested.

The documented 58 passing automated tests therefore do not establish complete requirements coverage.

## 5. Requirements Requiring Further Clarification

| Area | Related IDs | Required action |
|---|---|---|
| Teacher registration | FR-02 | Finalize A-01 |
| Use-case traceability | UC-001–UC-005 | Reconcile with design use cases |
| Database design | Database design | Align with implemented schema |
| Security testing | NFR-02, FR-20 | Add unauthenticated question-access test |
| Performance | NFR-12–NFR-17 | Set measurable response-time limits |
| Session management | NFR-07 | Define inactivity and expiry policy |
| Traceability | FR-01–FR-42, NFR-01–NFR-27 | Maintain complete master RTM |

## 6. Recommendations

1. Resolve all outstanding requirements and design decisions.
2. Keep the master RTM synchronized with the SRS.
3. Correct test descriptions that do not match their actual execution steps.
4. Add missing security, database and performance tests.
5. Align database documentation with the implemented schema.
6. Define measurable acceptance criteria for non-functional requirements.

## 7. Review Conclusion

The project has documented functional and non-functional requirements, design material and automated testing evidence. However, several documentation inconsistencies and verification gaps remain.

The project should not claim complete requirements coverage until the outstanding decisions are resolved and the planned tests are executed.

This review identifies documentation and traceability improvements. It does not claim that unexecuted application tests have passed.

---

**Reviewer:** Abdul Baseer
**Deliverable:** Requirements Analysis and SRS Review
