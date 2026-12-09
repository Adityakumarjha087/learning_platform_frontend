# Learning Platform Frontend

**Live:** https://learning-platform-frontend-gray.vercel.app · **API:** [learning_platform_backend](https://github.com/Adityakumarjha087/learning_platform_backend)

Frontend for a course platform where learners browse and enroll in courses, work through chapters and answer questions, and admins create and manage courses. Built with Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS and Ant Design.

See [WORKFLOW.md](WORKFLOW.md) for the architecture, request flow, pages, deployment and environment variables.

## Screenshots

| Light | Dark |
| --- | --- |
| ![Landing page, light theme](docs/screenshots/desktop-light.png) | ![Landing page, dark theme](docs/screenshots/desktop-dark.png) |
| ![Register page, light theme](docs/screenshots/register-light.png) | ![Sign in page, dark theme](docs/screenshots/login-dark.png) |

<img src="docs/screenshots/mobile-light.png" alt="Landing page on a phone" width="260">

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
- `src/lib/` helpers, including the theme init script.

## Theme

A sun/moon button switches between a light theme (white and green) and a dark theme (true black with
emerald, cyan and violet accents). The first visit follows the OS setting; the choice is saved in
`localStorage` and applied before the page paints.
- `src/hooks/` shared hooks.
