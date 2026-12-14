# 5. Results & Defect Analysis — Compass

## Test Execution Summary
- **Project Path**: `D:\universtiy\Web application\compass`
- **Test Environment**: TypeScript `5.7.2` / Node.js `v24.18.0` / Next.js `15.5.29` / Vitest `v5.1.2` (`jsdom`)
- **Command**: `npx tsc --noEmit` & `npm test` (`vitest run`)
- **TypeScript Check**: **PASS** (`0` errors)

| Level | Total | Passed | Failed | Not run |
| :--- | :---: | :---: | :---: | :---: |
| Unit | 6 | 6 | 0 | 0 |
| Integration | 3 | 3 | 0 | 0 |
| System | 2 | 1 | 1 | 0 |
| **Overall** | **11** | **10** | **1** | **0** |

## Defect Reporting

- **Defect ID / related test ID**: `DEF-01` / `ST-02` (`FR-05`)
- **Short description**: Completing 100% of a goal's tasks updates `progressPercentage` to `100%`, but `goal.status` remains `"In Progress"` instead of transitioning to `"Completed"`.
- **Steps to reproduce / input**: Create goal `"Finish Graduation Project"` with 1 task → open `/goals/[id]` → click `"Mark as done"` (`100%`) → open `/dashboard`.
- **Expected result**: Goal status automatically transitions to `"Completed"` and Dashboard displays `1 completed`.
- **Actual result**: Dashboard still displays `0 completed` (`TestingLibraryElementError: Unable to find an element with the text: /1 completed/`).
- **Root cause & fix status**: `api.setTaskCompleted()` in `src/lib/api.ts` updates task completion without updating parent `DbGoal.status`. Status: **Open** (fix planned in `setTaskCompleted` to auto-update `DbGoal.status` when all tasks complete).
