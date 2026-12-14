# 5. Results & Defect Analysis — Compass

## Test Execution Summary
- **Project Path**: `D:\universtiy\Web application\compass`
- **Command**: `npx tsc --noEmit` & `npm test` (`vitest run`)
- **TypeScript Check**: **PASS** (`0` errors)
- **Test Summary**: **5 Passed, 1 Failed (6 Total Tests across 3 Files)**

| Level | File | Test Case & FR | Status |
| :--- | :--- | :--- | :---: |
| **Unit** | `testing/unit/unit.test.ts` | `TC-UNIT-01 (FR-01)`: `formatDate()` local formatting & null handling | **PASS** |
| **Unit** | `testing/unit/unit.test.ts` | `TC-UNIT-02 (FR-04)`: `api.focusSessionsLog()` valid & invalid minutes | **PASS** |
| **Integration** | `testing/integration/integration.test.tsx` | `TC-INT-01 (FR-05)`: Goal + Task completion updates progress to 50% | **PASS** |
| **Integration** | `testing/integration/integration.test.tsx` | `TC-INT-02 (FR-04)`: `DashboardPage` logs 25 min focus | **PASS** |
| **System** | `testing/system/system.test.tsx` | `TC-SYS-01 (FR-02)`: Direction Finder quiz → Start career track | **PASS** |
| **System** | `testing/system/system.test.tsx` | `TC-SYS-02 (FR-06)`: 100% task completion marks goal Completed on Dashboard | **FAIL** |

---

## Defect Analysis

### Logical Defect (`DEF-01` — Detected by `TC-SYS-02` against `FR-06`)
- **Severity**: Medium (Business Logic / State Synchronization Bug)
- **Expected Behavior (`FR-06`)**:
  When all tasks belonging to a goal are marked as completed (`100%` task progress on `/goals/[id]`), the goal's status should automatically transition to `Completed` so the Dashboard's completed-goals counter updates (`1 completed`).
- **Actual Behavior**:
  `TC-SYS-02` marks all tasks done and reaches `100%` on `GoalDetailPage`, but `DashboardPage` still displays `0 completed` (`Unable to find an element with the text: /1 completed/`).
- **Root Cause (`src/lib/api.ts`)**:
  `api.setTaskCompleted()` updates `t.isCompleted` and `t.completedAt` on the task and `goalRow()` dynamically calculates `progressPercentage = 100`, **but `setTaskCompleted()` never updates the parent `DbGoal.status` to `"Completed"`**. Consequently, `api.dashboard()` filters `g.goalStatus === "Completed"` and still counts the 100%-done goal as `"In Progress"`.
- **Conclusion**:
  5 out of 6 test cases pass cleanly across Unit, Integration, and System levels. The single failing System Test exposes a genuine state-synchronization bug between `Tasks`, `Goals`, and `Dashboard` analytics.
