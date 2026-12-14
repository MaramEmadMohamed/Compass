# Compass

**Compass** is a personal productivity, habit-tracking, and career direction web application built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, and **Lucide Icons**.

It helps students and early-career developers connect career discovery with learning roadmaps, personal goals, daily habits, and focus momentum in a single workspace.

---

## Core Features & Routes

| Route | Description |
| :--- | :--- |
| `/` | Entry redirect (sends first-time visitors to `/onboarding`, returning users to `/dashboard`). |
| `/onboarding` | 3-step setup wizard powered by React Hook Form + Zod validation. |
| `/dashboard` | Daily focus card, 25-minute quick focus logger, stat overview, habit checklist, active roadmap, and 7-day Momentum chart. |
| `/direction-finder` | 8-question weighted assessment across 10 technical disciplines with match percentages, signals, and skill gaps. |
| `/career` | Career track CRUD, ordered milestones, lesson checklists, and filterable learning resources. |
| `/habits` | Streak tracking, energy windows, 7-day habit rhythm table, lifestyle balance breakdown, and Tiny Wins log. |
| `/goals` & `/goals/[id]` | Goal management with short/long-term horizon filtering, risk status indicators, and task breakdown. |

---

## Tech Stack

- **Framework:** Next.js `15.5.29` (App Router)
- **UI & Language:** React `19.0.0`, TypeScript `5.7.2` (`strict: true`)
- **Styling & Components:** Tailwind CSS `3.4.17`, shadcn/ui (Radix UI primitives + `cva` + `tailwind-merge`), Lucide React (`lucide-react`)
- **Forms & Validation:** React Hook Form + `@hookform/resolvers` + Zod
- **Persistence:** Browser `localStorage` (`src/lib/local-db.ts`) abstracted behind an async service layer (`src/lib/api.ts`)
- **Testing:** Vitest + React Testing Library + `jsdom` (`testing/`)

---

## Project Structure

```text
compass/
├── src/
│   ├── app/                  # App Router pages & layouts
│   ├── components/
│   │   ├── shared/           # Reusable composite UI components (CheckButton, FilterTabs, ModalActions, etc.)
│   │   ├── ui/               # shadcn/ui primitives (Button, Card, Dialog, Progress, Switch, Input, etc.)
│   │   ├── icons.tsx         # Lucide icon exports
│   │   └── shell.tsx         # AppShell navigation & PageHeader
│   └── lib/
│       ├── analytics.ts      # Streak, weekly focus & Momentum calculations
│       ├── api.ts            # Async service layer & validation
│       ├── constants.ts      # Domain enums & UI constants
│       ├── helpers.ts        # Pure UI/domain helper functions
│       ├── local-db.ts       # localStorage schema, seed & date helpers
│       ├── mappers.ts        # View-model & DTO mappers
│       ├── profile.tsx       # ProfileProvider React context
│       ├── schemas.ts        # Zod validation schemas
│       ├── seed.ts           # Direction Finder question bank & catalog
│       ├── types.ts          # Domain & UI form TypeScript interfaces
│       └── utils.ts          # Tailwind cn() & local date formatting helpers
└── testing/
    ├── 01-test-scope-and-requirements.md
    ├── 05-results-and-defect-analysis.md
    ├── setup.ts
    ├── unit/                 # Unit tests
    ├── integration/          # Integration tests
    └── system/               # End-to-end system flow tests
```

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Run tests:**
   ```bash
   npm test
   ```
   You can also run targeted suites:
   - `npm run test:unit`
   - `npm run test:integration`
   - `npm run test:system`

4. **Build for production:**
   ```bash
   npm run build
   npm run start
   ```
