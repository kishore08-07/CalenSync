# CalenSync Planner

CalenSync Planner is a frontend-only calendar app with range selection, notes, holiday cues, and a theme switcher. The experience stays fully client-side and focuses on a clear, tactile calendar workflow.

## What it does

- Pick a start date and an end date directly on the calendar grid.
- See clear visual states for start, end, and in-between days.
- Hover holidays to see a small illustrated tooltip.
- Write notes for a selected date range or for the month.
- Switch between system, light, and dark themes.
- Save notes and theme choice locally in the browser.

## Design choices

- The layout is split into a hero panel and a working calendar area on desktop, then collapses cleanly on smaller screens.
- Glassmorphism is used for the main panels to create a soft layered surface.
- GSAP is used sparingly for entry and selection feedback.
- The state flow is handled with a reducer so date selection stays predictable.
- Keyboard support is built into the calendar grid for accessibility.

## Tech Stack

- Next.js 16
- React 19
- Tailwind CSS 4
- GSAP
- date-fns
- Glassmorphism styling

## Run Locally

1. Install dependencies
   npm install

2. Start the dev server
   npm run dev

3. Open the app
   http://localhost:3000

Optional:

- Lint: npm run lint
- Build: npm run build
- Start production: npm start