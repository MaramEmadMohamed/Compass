# 1. Test Scope & Requirements — Compass

## Purpose
Focused test plan for **Compass** (`D:\universtiy\Web application\compass`), aligned 1-to-1 with the **Functional Requirements (`FR-01` .. `FR-06`)** defined in the Project Report (`Compass-4-Project-Report.pdf`).

## Functional Requirements & Test Traceability Matrix

| FR ID | Functional Requirement (From Project Report) | Test Case ID | Level | Target in Code |
| :--- | :--- | :--- | :--- | :--- |
| **FR-01** | Date formatting & safe local date handling across UI views. | **TC-UNIT-01** | Unit | `formatDate()` in `src/lib/utils.ts` |
| **FR-04** | Focus session logging (`1..600` min) with input validation. | **TC-UNIT-02** | Unit | `api.focusSessionsLog()` in `src/lib/api.ts` |
| **FR-05** | Goal task breakdown dynamically updates completion percentage (`50%`). | **TC-INT-01** | Integration | `api.createGoal`, `createTask`, `setTaskCompleted`, `goal` |
| **FR-04** | Dashboard logs 25-minute focus sessions and displays confirmation. | **TC-INT-02** | Integration | `DashboardPage` + `api` + `ProfileProvider` |
| **FR-02** | Direction Finder evaluates 8 answers and launches a Career Track. | **TC-SYS-01** | System | `DirectionFinderPage` → `api.submitAnswers` → `api.createPath` |
| **FR-06** | Completing 100% of a goal's tasks automatically marks the goal Completed on Dashboard. | **TC-SYS-02** | System | `GoalDetailPage` → `api.setTaskCompleted` → `DashboardPage` |
