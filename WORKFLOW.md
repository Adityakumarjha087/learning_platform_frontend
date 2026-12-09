# How the Learning Platform frontend works

This repository is the browser app. It is a Next.js 14 (App Router) project written in TypeScript with
Tailwind CSS and Ant Design. Every page is a client component that talks directly to a separate
Express + MongoDB API ([learning_platform_backend](https://github.com/Adityakumarjha087/learning_platform_backend),
hosted on Render). The frontend itself has no API routes and no database.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    Pages["Next.js pages<br/>(client components)"]
    Auth["AuthContext<br/>axios interceptors"]
    LS[("localStorage<br/>token, theme")]
    RZP["Razorpay checkout.js"]
  end

  subgraph Render
    API["Express API<br/>/api/auth, /api/courses, ..."]
  end

  DB[("MongoDB")]
  Vercel["Vercel<br/>static + SSR shell"]

  Vercel -- "HTML / JS" --> Pages
  Pages --> Auth
  Auth <--> LS
  Auth -- "Bearer JWT over HTTPS" --> API
  Pages -- "paid courses" --> RZP
  API --> DB
```

### Request flow

1. Vercel serves the pages. On load an inline script in `layout.tsx` applies the saved theme before paint.
2. `AuthProvider` reads the JWT from `localStorage` and calls `GET /api/auth/me` to restore the user.
3. A global axios request interceptor adds `Authorization: Bearer <token>` to every call. A response
   interceptor clears the token and sends the user to `/login` on any `401` (except on the auth pages).
4. `ProtectedRoute` waits for the auth check, redirects anonymous visitors to `/login` and users without an
   allowed role to `/dashboard`.
5. Pages call the backend with `axios` using `NEXT_PUBLIC_API_URL` (default
   `https://learning-platform-backend-sa8z.onrender.com`).

## Pages

| Route | Who | What it does | Backend calls |
| --- | --- | --- | --- |
| `/` | everyone | Landing page | none |
| `/login`, `/register` | everyone | Sign in / sign up. "Register as administrator" sends an admin token to `create-admin` | `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/create-admin` |
| `/dashboard` | learner, admin | Course list, enrolment, link to the admin dashboard | `GET /api/courses`, `GET /api/courses/enrolled`, `GET /api/courses/instructor`, `POST /api/courses/:id/enroll` |
| `/courses` | signed in | Course catalogue with Razorpay checkout for paid courses | `GET /api/courses`, `POST /api/courses/:id/enroll` |
| `/courses/create`, `/courses/[id]/edit` | admin | Create or edit course details | `POST /api/courses`, `GET`/`PUT /api/courses/:id` |
| `/courses/[id]/learn?chapter=` | learner | Chapter content and questions (first chapter when no `chapter` is given) | `GET /api/courses/:id` |
| `/admin/dashboard` | admin | Admin course list and "Add course" form | `GET /api/courses/instructor`, `POST /api/courses` |
| `/admin/dashboard/builder/[courseId]` | admin | Section / unit / chapter / question builder | `GET /api/courses/:id` and nested `POST` calls |

## Main components

| Path | Responsibility |
| --- | --- |
| `src/app/layout.tsx` | Fonts, theme init script, glow background, providers |
| `src/context/AuthContext.tsx` | User state, login/register/logout, axios interceptors |
| `src/context/ThemeContext.tsx` | Light/dark state, `localStorage` persistence, Ant Design `ConfigProvider` theme |
| `src/lib/theme.ts` | Theme storage key and the pre-paint script |
| `src/components/ThemeToggle.tsx`, `FloatingThemeToggle.tsx` | Sun/moon button (in the dashboard navs, top corner elsewhere) |
| `src/context/LoadingContext.tsx`, `components/LoadingScreen.tsx` | Full-screen loading overlay |
| `src/components/ProtectedRoute.tsx` | Auth and role gate |
| `src/components/CourseCard.tsx`, `PasswordInput.tsx`, `AudioRecorder.tsx` | Shared UI |
| `src/lib/formatPrice.ts` | Shows `Free` or a rupee price |

### Theming

`tailwind.config.js` maps the colour families used in the markup (`gray`, `primary`, `blue`, `purple`,
`pink`, `red`, `green`, `white`, ...) to CSS variables defined in `src/app/globals.css`. `:root` holds the
light palette (white and green), `.dark` the dark palette (true black with emerald, cyan and violet). The
`.dark` class on `<html>` is set before paint from `localStorage.theme`, falling back to the OS preference.

## Data model (as seen by the frontend)

- **User**: `id`, `name`, `email`, `role` (`learner` or `admin`).
- **Course**: `title`, `description`, `price`, `thumbnail`, `instructor`, `enrolledStudents`, and
  `sections → units → chapters → questions`.
- **Question**: `type` (`multiple-choice`, `fill-blank`, `text`, `audio`), `question`, `options`, `points`, optional `media`.

The data is stored in MongoDB by the backend; see its WORKFLOW.md for the schema.

## External services

- Backend API on Render (free instance: the first request after a while can take up to a minute).
- Razorpay checkout script for paid courses (`NEXT_PUBLIC_RAZORPAY_KEY_ID`).
- Google Fonts (Lexend) and rsms.me (Inter).

## Local setup

```bash
npm ci
npm run dev        # http://localhost:3000
```

The backend only allows CORS from the production frontend origin, so signing in from `localhost` needs a
local backend (set `NEXT_PUBLIC_API_URL=http://localhost:5000` and allow that origin there).

## Checks

There is no test suite in this repository. Before pushing:

```bash
npx tsc --noEmit
npm run build
```

## Deployment

Vercel project `learning-platform-frontend` (Next.js preset, root directory `.`), connected to this
repository. Every push to `main` creates a production deployment, served at
https://learning-platform-frontend-gray.vercel.app.

## Environment variables

Names only:

- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_RAZORPAY_KEY_ID`
