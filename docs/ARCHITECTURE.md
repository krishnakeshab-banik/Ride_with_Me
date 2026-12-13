# Architecture

## Principles

- Frontend and backend are separate apps communicating only through the documented REST API.
- Business logic lives in backend **services**, never in React components.
- UI components are small, typed and reusable; API calls live in `services/`, not in components.
- Secrets exist only on the backend.

## Frontend (`frontend/src`)

| Folder | Responsibility |
| --- | --- |
| `components/ui` | Design-system primitives (Button, Input, Card, ...) built from the supplied designs |
| `components/layout` | Responsive shells: mobile bottom navigation, desktop sidebar/header |
| `pages` | One component per screen, composed from components |
| `routes` | React Router route table, guards |
| `services` | Axios client and one service module per API domain |
| `hooks` | Reusable stateful logic (data loading, forms) |
| `types` | Shared TypeScript types for API payloads |
| `config` | Typed environment access |
| `utils` | Pure helpers |
| `styles` | Tailwind entry and design tokens (`@theme` in `index.css`) |

Stack: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Axios, Lucide React.
Path alias: `@/` maps to `src/`.

## Backend (`backend/src`)

Request flow: `routes` → `middleware` (auth, validation) → `controllers` → `services` → `repositories` → database.

| Folder | Responsibility |
| --- | --- |
| `routes` | URL-to-controller mapping, grouped per feature |
| `controllers` | HTTP concerns only: read request, call service, send response |
| `services` | Business logic (verification, matching, invitations, ...) |
| `repositories` | All database access |
| `models` | Domain types / schema definitions |
| `validators` | Zod request schemas, applied via `middleware/validate` |
| `middleware` | Validation, authentication, authorisation, centralised error handling |
| `config` | Zod-validated environment variables |
| `utils` | `AppError` and other helpers |

All errors are returned in one shape:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Invalid request", "details": [] } }
```

## Database recommendation

**PostgreSQL**, accessed through **Prisma** (to be installed in Phase 1 when the first models are needed).

Why:

- The domain is highly relational: users, universities, travel requests, invitations, groups, memberships, trips, fare splits, ratings.
- Transactions are needed for group formation and fare splitting.
- Matching queries (same destination, overlapping time windows, optional geo-proximity) are well served by SQL indexes and, if required later, PostGIS.
- Mature hosting options (Neon, Supabase, Railway, RDS) and Prisma gives typed queries and migrations.

No database is configured yet. Decision needed from the project owner before Phase 1 backend work.

## Authentication (Phase 1)

The frontend screens are built. Phone OTP, email verification and session handling currently go through a browser-only preview adapter so the flows can be reviewed before the APIs exist. The real design remains phone number + OTP login, short-lived JWT access tokens with rotating refresh tokens, and role/ownership checks in middleware. That work needs an SMS provider and will replace the preview adapter without changing the screens.

## External dependencies by phase

| Phase | Dependency | Status |
| --- | --- | --- |
| 1 | SMS/OTP provider, email provider, approved university email-domain directory, PostgreSQL | Not configured |
| 2 | Maps / places autocomplete provider | Not configured |
| 5 | Fare estimation source for Uber / Ola / Rapido | Not configured (see risks) |
| 6 | UPI deep links (no credentials needed) | n/a |

**Risk (Phase 5):** Uber, Ola and Rapido do not all offer public fare-estimate APIs. We will not fake these integrations; the approach will be agreed before Phase 5.
