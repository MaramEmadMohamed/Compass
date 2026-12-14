# 1. Test Scope & Requirements — Compass

## 1.1 Purpose
This document defines the testing scope, functional and non-functional requirements, target modules, expected behaviors, and traceability across **Unit**, **Integration**, and **System** testing for the **Compass** web application (`compass-frontend`).

---

## 1.2 In-Scope Modules & Functions
- **Utilities (`src/lib/utils.ts`)**: `cn`, `parseDate`, `formatDate`, `formatShortDate`, `formatTime`, `todayIso`
- **Local Persistence (`src/lib/local-db.ts`)**: `dateKey`, `today`, `addDays`, `startOfWeek`, `weekdayOf`, `localDateOfIso`, `getDb`, `saveDb`, `newId`, `resetDb`
- **Service / API Layer (`src/lib/api.ts`)**:
  - Profile & Onboarding: `updateMe`, `onboarding`, `saveOnboardingStep`, `completeOnboarding`
  - Dashboard & Analytics: `dashboard`, `momentumToday`, `momentumWeek`, `weeklyFocus`, `streak`, `focusSessionsLog`
  - Career Tracks, Milestones, Lessons, Resources: `paths`, `createPath`, `updatePath`, `deletePath`, `tracks`, `track`, `addMilestone`, `setMilestoneCompleted`, `setLessonCompleted`, `resources`, `setResourceCompleted`
  - Goals & Tasks: `goals`, `goal`, `createGoal`, `updateGoal`, `deleteGoal`, `tasks`, `createTask`, `updateTask`, `setTaskCompleted`, `deleteTask`
  - Habits & Tiny Wins: `habits`, `createHabit`, `updateHabit`, `deleteHabit`, `habitLogs`, `logHabit`, `tinyWins`, `createTinyWin`, `deleteTinyWin`, `energyWindows`
  - Direction Finder: `questions`, `submitAnswers`, `latestRecommendation`
  - Error Handling: `ApiError`, `errorMessage`, `fieldError`
- **UI Components & Context (`src/components/**`, `src/lib/profile.tsx`)**:
  - `Button`, `Badge`, `Progress`, `Modal` (Radix `Dialog`), `Toggle` (Radix `Switch`), `ErrorNote`, `EmptyState`, `Avatar`
  - `ProfileProvider`, `useProfile`, `AppShell`, `HomeRedirect`
- **App Pages (`src/app/**`)**:
  - `/`, `/onboarding`, `/dashboard`, `/direction-finder`, `/career`, `/habits`, `/goals`, `/goals/[id]`

### Out of Scope
- External REST backend / SQL database (the application runs browser-local via `localStorage`).
- Unused settings route (`settings()` / `updateSettings()` exist in `api.ts` with no active `/settings` page).

---

## 1.3 Requirements & Expected Behavior Matrix

| Req ID | Feature / Area | Expected Behavior | Test Level | Test File |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-01** | Local Date & Time Formatting | `YYYY-MM-DD` strings parse at local midnight without UTC day shift; `todayIso()` returns local date. | Unit | `testing/unit/utils.test.ts`, `testing/unit/local-db.test.ts` |
| **REQ-02** | Local Storage Seeding & Reset | Initial `getDb()` seeds sample data (`version: 1`), recovers from corrupted JSON, and `resetDb()` restores seed state. | Unit | `testing/unit/local-db.test.ts` |
| **REQ-03** | Input Validation & `ApiError` | Empty/oversized titles, invalid enums, out-of-range focus minutes (`1..600`), and mismatched quiz options throw typed `ApiError` with field details. | Unit | `testing/unit/api-helpers-and-validation.test.ts` |
| **REQ-04** | Accessible UI Primitives | `Modal` opens/closes via Escape/backdrop, `Toggle` exposes `role="switch"`, `Progress` clamps `0..100`, `Avatar` computes initials. | Unit | `testing/unit/ui-components.test.tsx` |
| **REQ-05** | Cascading & Relational Integrity | `deletePath` removes milestones and unlinks goals/resources (`pathId = null`); `deleteGoal` removes tasks and unlinks habits; `setLessonCompleted` rolls up milestone status. | Integration | `testing/integration/api-db-integration.test.ts` |
| **REQ-06** | Momentum & Streak Engine | Daily habit completion updates streaks (`countStreak`) and weighted Momentum (`40/25/20/15`) normalized over active weights. | Integration | `testing/integration/api-db-integration.test.ts` |
| **REQ-07** | Profile Context & App Shell | `ProfileProvider` hydrates display name from `localStorage`; `AppShell` marks active nav (`aria-current="page"`) and resets DB + onboarding flag on confirmation. | Integration | `testing/integration/profile-and-shell.test.tsx` |
| **REQ-08** | Dashboard Interactivity | Dashboard renders stats, logs 25-min focus blocks, and toggles daily habits between completed and skipped. | Integration | `testing/integration/pages-integration.test.tsx` |
| **REQ-09** | Career Roadmap & Resources | Selecting tracks, deleting active track without 404, adding milestones, toggling lessons, and toggling resource completion work seamlessly. | Integration | `testing/integration/pages-integration.test.tsx` |
| **REQ-10** | Goals & Invalid Dynamic Route | Goals filter by horizon (`Short-term` / `Long-term`), overdue goals remain editable, `/goals/[id]` toggles tasks & status, and `/goals/abc` shows error instead of hanging. | Integration | `testing/integration/pages-integration.test.tsx` |
| **REQ-11** | Habits & Tiny Wins | Multi-target habits toggle cleanly, modal errors show inline inside dialog, and Tiny Wins can be created and deleted. | Integration | `testing/integration/pages-integration.test.tsx` |
| **REQ-12** | End-to-End User Journeys | Full flows work end-to-end: (1) `/` → `/onboarding` (Zod validation + goal creation) → `/dashboard`; (2) `/direction-finder` → `Start this path` → `/career`; (3) Goal/Habit updates → Reset. | System | `testing/system/end-to-end-flows.test.tsx` |

---

## 1.4 Entry & Exit Criteria
- **Entry Criteria**: TypeScript compiles (`npx tsc --noEmit`), production build succeeds (`npm run build`), Vitest & Testing Library dependencies installed.
- **Exit Criteria**: 100% of Unit, Integration, and System test suites pass via `npm test` with zero uncaught errors, and all results and defects are documented in `testing/05-results-and-defect-analysis.md`.
