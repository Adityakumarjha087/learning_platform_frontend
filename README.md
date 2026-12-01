# Learning Platform Frontend

Frontend for a course platform where learners browse and enroll in courses, work through chapters and answer questions, and admins create and manage courses. Built with Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS and Ant Design.

Live site: https://learning-platform-frontend-gray.vercel.app

## Getting started

```bash
npm ci
npm run dev     # development server on http://localhost:3000
npm run build   # production build
npm run start   # serve the production build
npx tsc --noEmit  # type check
```

## Configuration

The app talks to a separate backend API. Set these variables in `.env.local` (all optional for local browsing):

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API. Falls back to the hosted backend when unset. |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Razorpay key used by the checkout on the courses page. |

## Project structure

- `src/app/` routes: landing page, `login`, `register`, `dashboard` (learner), `courses` (browse, create, edit, learn) and `admin/dashboard` (course builder).
- `src/components/` shared UI such as the course card, password input, route protection and loading screen.
- `src/context/` auth, theme and loading providers.
- `src/hooks/` shared hooks.
