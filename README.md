# SMARTPDF AI

An AI-powered PDF editing and document intelligence web application.

> **Status:** Project initialization complete. Frontend foundation, design tokens, routing, linting, and strict TypeScript configuration are in place.

---

## Approved Technology Stack

- **Frontend:** React + TypeScript + Vite
- **Styling:** Tailwind CSS v4 + CSS Custom Properties Design System
- **Routing:** React Router
- **Backend (planned):** Node.js + TypeScript
- **AI (planned):** Google Gemini API (server-side only)
- **Database (planned):** PostgreSQL
- **Authentication (planned):** Firebase Authentication

---

## Folder Structure

```text
src/
  assets/                 # Static assets (images, icons, fonts)
  components/
    layout/               # AppShell, Container, and structural layout primitives
    ui/                   # Reusable UI foundations (Typography, Button, Input, Card)
  contexts/               # React Context providers (ThemeProvider)
  features/
    ai-assistant/         # AI assistant feature module (placeholder)
    landing/              # Landing page feature module (pending approval)
    pdf-editor/           # PDF editor feature module (placeholder)
  hooks/                  # Shared custom React hooks (useTheme, useMediaQuery)
  pages/                  # Route-level page components
  services/               # Environment & API client abstractions
  styles/                 # Global CSS, Tailwind theme config, and design tokens
  types/                  # Shared TypeScript definitions and route constants
  utils/                  # Pure utility helpers (cn, breakpoints)
```

---

## Prerequisites

- **Node.js:** v20+ (tested on v22)
- **npm:** v10+

---

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Populate the values in `.env`. Never commit `.env` to version control, and never expose private keys (`GEMINI_API_KEY`, `DATABASE_URL`, Firebase Admin credentials) with a `VITE_` prefix.

3. **Start the development server**

   ```bash
   npm run dev
   ```

---

## Available Scripts

| Command                | Description                                                  |
| ---------------------- | ------------------------------------------------------------ |
| `npm run dev`          | Start Vite local development server                          |
| `npm run build`        | Run TypeScript project check (`tsc -b`) and production build |
| `npm run build:dev`    | Run Vite build in development mode                           |
| `npm run preview`      | Preview the production build locally                         |
| `npm run typecheck`    | Run strict TypeScript type checks without emitting files     |
| `npm run lint`         | Run ESLint across the codebase                               |
| `npm run lint:fix`     | Auto-fix ESLint issues where possible                        |
| `npm run format`       | Format codebase with Prettier                                |
| `npm run format:check` | Verify Prettier formatting                                   |

---

## Responsive Breakpoints

Configured in `src/styles/globals.css` and mirrored in `src/utils/breakpoints.ts`:

- `xs`: `480px` (`30rem`)
- `sm`: `640px` (`40rem`)
- `md`: `768px` (`48rem`)
- `lg`: `1024px` (`64rem`)
- `xl`: `1280px` (`80rem`)
- `2xl`: `1536px` (`96rem`)
