# US Estimating

A responsive website for US Estimating, providing construction estimating services, trade-specific information, work sample previews and online project inquiries.

The application uses Next.js App Router with statically generated public pages and server-side API routes for inquiry processing.

## Website

- Production domain: [usestimating.com](https://usestimating.com/)
- Development preview: [dev.usestimating.com](https://dev.usestimating.com/)

## Features

- Construction cost estimating, quantity takeoffs, scheduling and planning.
- Trade directory covering 20 construction categories.
- Interactive work sample previews and project showcase.
- Contact and quote request forms with document submission support.
- Supabase-backed inquiry persistence and private document storage.
- Transactional email notifications through Resend.
- Server-side input validation, rate limiting and Cloudflare Turnstile integration.
- Responsive layouts, route-specific metadata, social sharing previews and legacy URL redirects.

## Technology stack

| Technology | Purpose |
| --- | --- |
| Next.js (App Router) | Application framework and server-side API routes |
| React and TypeScript | User interface and type safety |
| Tailwind CSS and CSS | Styling and responsive layouts |
| Supabase | PostgreSQL database and private file storage |
| Resend | Transactional email |
| Cloudflare Turnstile | Automated submission protection |
| Zod | Input validation |
| Lucide React | Interface icons |

## Getting started

### Prerequisites

- Node.js — use the version specified in `.nvmrc`.
- npm.
- Configured Supabase, Resend and Turnstile credentials for end-to-end inquiry functionality.

### Installation

From the repository root:

```bash
npm ci
```

Copy `.env.example` to `.env.local` and configure the required values.

```bash
# macOS / Linux
cp .env.example .env.local
```

```powershell
# Windows PowerShell
Copy-Item .env.example .env.local
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```text
public/             Static assets, branding and work sample data
src/
  app/              Pages, layouts, metadata and API routes
  components/       Shared UI and layout components
  features/         Feature-specific UI and application logic
  lib/              Shared utilities and server integrations
  styles/           Shared styles
  proxy.ts          Canonical redirects and indexing controls
supabase/
  migrations/       Database migration files
  functions/        Edge function source and documentation
docs/               Backend configuration and operational documentation
```

## Validation and production build

```bash
npm run lint
npm run build
npm run typecheck
npm run start
```

`npm run start` serves the optimized build. Deploy to a hosting environment that supports the Next.js Node.js runtime; static-only hosting is not sufficient for the inquiry API routes.

## Deployment configuration

Configure environment variables in the target hosting environment before building. Refer to [`.env.example`](.env.example) for the full configuration reference. Keep server credentials private and never commit populated environment files.

| Setting | Development preview | Production |
| --- | --- | --- |
| `SITE_SOCIAL_IMAGE_ORIGIN` | `https://dev.usestimating.com` | `https://usestimating.com` |
| `SITE_INDEXING_ENABLED` | `false` | `true` only after release approval |

Canonical search URLs use the main domain. Social image origin is configured separately to support sharing links from the preview deployment.

Before enabling inquiry submissions and email dispatch, verify the target database schema, access policies, private storage, trusted proxy IP header, allowed origins, Turnstile configuration, email delivery and document retention. Use approved test data and recipients. Do not assume the repository's migrations alone provision all existing backend services.

Additional operational references:

- [Database baseline](docs/database/production-baseline.md)
- [Transactional email configuration](docs/email/resend-outbox-plan.md)

## Repository policy

The repository contains application source, required assets, dependency lockfiles, configuration templates and relevant backend definitions. Local agent tooling, test artifacts, build output and credentials are excluded from version control.

Review changes and validate the production build before deployment.
