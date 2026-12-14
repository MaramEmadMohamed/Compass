# 1. Test Scope & Requirements — Compass

## Purpose
Simple, focused test plan for **Compass** (`D:\universtiy\Web application\compass`), covering **Unit**, **Integration**, and **System** testing with one clear test case per requirement so every test is easy to trace and discuss.

## Test Scope & Traceability Matrix

| Test Case ID | Level | Target in Code | Expected Behavior |
| :--- | :--- | :--- | :--- |

//unit testing
| **TC-UNIT-01** | Unit | `formatDate()` in `src/lib/utils.ts` | Formats `2026-12-14` as `"14 Dec 2026"` and `null` as `"No date"`. |
| **TC-UNIT-02** | Unit | `api.focusSessionsLog()` in `src/lib/api.ts` | Logs valid minutes (`25`) and rejects `0` minutes with validation error. |



//integration testing

| **TC-INT-01** | Integration | `api.createGoal`, `createTask`, `setTaskCompleted`, `goal` | Completing 1 out of 2 tasks updates `goal.progressPercentage` to `50%`. |
| **TC-INT-02** | Integration | `DashboardPage` + `api` + `ProfileProvider` | Clicking `"Log 25 min focus"` saves the session and shows confirmation text. |



//system testing

| **TC-SYS-01** | System | `DirectionFinderPage` → `api.submitAnswers` → `api.createPath` | Completing the 8-question quiz generates a recommendation and creates a Career Track. |
| **TC-SYS-02** | System | `HabitsPage` Energy Windows | User can click an `"Add window"` button on `/habits` to create a custom energy window. |
