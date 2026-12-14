# 5. Results & Defect Analysis — Compass

## Test Execution Summary
- **Project Path**: `D:\universtiy\Web application\compass`
- **Command**: `npx tsc --noEmit` & `npm test` (`vitest run`)
- **TypeScript Check**: **PASS** (`0` errors)
- **Test Summary**: **5 Passed, 1 Failed (6 Total Tests across 3 Files)**

| Level | File | Test Case | Status |
| :--- | :--- | :--- | :---: |
| **Unit** | `testing/unit/unit.test.ts` | `TC-UNIT-01`: `formatDate()` local formatting & null handling | **PASS** |
| **Unit** | `testing/unit/unit.test.ts` | `TC-UNIT-02`: `api.focusSessionsLog()` valid & invalid minutes | **PASS** |
| **Integration** | `testing/integration/integration.test.tsx` | `TC-INT-01`: Goal + Task completion updates progress to 50% | **PASS** |
| **Integration** | `testing/integration/integration.test.tsx` | `TC-INT-02`: `DashboardPage` logs 25 min focus | **PASS** |
| **System** | `testing/system/system.test.tsx` | `TC-SYS-01`: Direction Finder quiz -> Start career track | **PASS** |
| **System** | `testing/system/system.test.tsx` | `TC-SYS-02`: Add custom Energy Window from `HabitsPage` | **FAIL** |

---

## Defect Analysis

### Open Defect (`DEF-01` — Found by `TC-SYS-02`)
- **Test Case**: `TC-SYS-02` (`testing/system/system.test.tsx`)
- **Severity**: Medium (Missing Feature / Enhancement)
- **Error Observed**:
  `TestingLibraryElementError: Unable to find an accessible element with the role "button" and name /Add window/i`
- **Root Cause**:
  `HabitsPage` (`src/app/(app)/habits/page.tsx`) displays the seeded Energy Windows (`Peak focus`, `Reset window`, `Wind down`) via `api.energyWindows()`, and `api.ts` does not yet provide a `createEnergyWindow` method or UI modal to add/edit custom energy windows.
- **Conclusion**:
  Core flows (date formatting, focus logging, goal/task progress calculation, dashboard interactivity, and Direction Finder → Career Track creation) all pass reliably (`5/6`). The single system failure clearly highlights the pending Energy Windows creation feature for future release.
