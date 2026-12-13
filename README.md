# Ride With Me

> Your Journey, Together.

Ride With Me is a full-stack student mobility platform that helps college students travelling to the same destination discover compatible travel partners and create or compare travel requests.

> Ride With Me is a travel-matching platform, **not** a cab-booking application. Users still book rides and complete payments in Uber, Ola, Rapido, or another external provider app.

## Problem Statement

Students often travel from the same college or neighbourhood to the same destination, but they have limited ways to:

- find other students travelling on the same date and route;
- coordinate pickup, destination, and departure time;
- compare likely cab costs across providers; or
- split a ride safely with people from the same community.

Current cab apps usually focus on the booking transaction and do not provide a student-focused way to discover compatible co-travellers.

## Solution

Ride With Me provides a responsive, student-oriented matching experience where users can:

- complete onboarding with phone, identity, academic, and community details;
- create a travel request with pickup point, destination, date, departure time, seat count, and preferences;
- automatically search for compatible partners or browse available requests;
- filter partners by destination, date, departure time, pickup area, community, and available seats;
- review partner profiles and send, accept, or decline invitations; and
- continue searching or cancel an active search.

Matching currently considers route compatibility, pickup proximity, departure flexibility, travel date, community, available seats, and a compatibility score. Cab fare comparison and shared cost calculations are planned, but are not implemented yet.

## Key Features Implemented

### Frontend

- Landing, login, signup, OTP verification, and complete onboarding flows
- Student profile information, photo preview, university, study, preferences, and location screens
- Responsive application layout with desktop navigation and mobile bottom navigation
- Home, Explore, Create Request, Find Partner, Browse Partners, and Notifications screens
- Partner cards and profile screens
- Invitation listing, invitation details, accept, and decline flows
- Browser-only preview authentication adapter for UI development
- Reusable typed UI components and responsive Tailwind styling

### Backend

- Health API and centralized error handling
- Zod-based request validation
- Helmet security headers and CORS configuration
- Travel-request creation and retrieval
- Automatic compatible-partner search
- Partner browsing with route, date, time, pickup, community, seats, transport, and text filters
- Partner match scoring and eligibility rules
- Invitation creation, listing, detail, accept, and decline operations
- Search state management for pending, match-found, continuing, and cancelled states
- In-memory data storage for development and testing

## Development Status

| Area | Status |
| --- | --- |
| Project architecture and setup | Done |
| Health API | Done |
| Frontend onboarding and authentication UI | Done |
| Frontend discovery and travel-request UI | Done |
| Matching and invitation UI | Done |
| Matching and invitation REST APIs | Done |
| Unit and API tests | Passing: 15 backend and 12 frontend tests |
| Database integration | Pending |
| Production authentication and OTP provider | Pending |
| Group management and chat | Not started |
| Cab fare comparison | Not started |
| Trips and fare splitting | Not started |
| Profile and settings | Not started |

The browser preview adapter is a development convenience. It is not a production database or authentication system.

## Tech Stack

### Frontend

- React 19
- TypeScript
- Vite 8
- Tailwind CSS 4
- React Router 7
- Axios
- Lucide React
- Vitest

### Backend

- Node.js
- Express 5
- TypeScript
- Zod
- Helmet
- CORS
- dotenv
- Vitest
- Supertest

### Tooling

- Independent npm applications for the frontend and backend
- tsx for backend development
- concurrently for combined local development

### Planned Integrations

- PostgreSQL with Prisma
- SMS and email OTP providers
- Maps or places autocomplete provider
- Uber, Ola, and Rapido fare-estimation sources, where legally and technically available
- UPI deep links for ride cost sharing

## Repository Structure

```text
Ride_with_me/
├── frontend/                 # React client application
│   ├── src/
│   │   ├── components/       # UI, layout, matching, and illustration components
│   │   ├── pages/            # Route-level screens
│   │   ├── routes/           # Route definitions and guards
│   │   ├── services/         # API clients and preview adapters
│   │   ├── context/          # Authentication and onboarding state
│   │   ├── hooks/            # Reusable stateful logic
│   │   ├── types/            # Shared frontend types
│   │   └── utils/            # Pure helpers and tests
│   └── package.json
├── backend/                  # Express REST API
│   ├── src/
│   │   ├── routes/           # HTTP route definitions
│   │   ├── controllers/      # HTTP request/response handling
│   │   ├── middleware/       # Validation, authentication, and error handling
│   │   ├── matching/         # Matching rules, service, store, and types
│   │   ├── services/         # Business services
│   │   ├── validators/       # Zod schemas
│   │   └── config/           # Environment configuration
│   └── package.json
├── docs/                     # Architecture, API, and phase documentation
└── package.json              # Convenience scripts for both applications
```

## Prerequisites

- Node.js 20 or newer
- npm
- Git

## Environment Setup

PowerShell examples:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Keep secrets only in `backend/.env`. Variables prefixed with `VITE_` are exposed to the frontend; never put credentials or private keys in those variables.

## Installation

From the repository root:

```powershell
npm install
npm run install:all
```

## Running the Project

Run the frontend and backend together:

```powershell
npm run dev
```

This starts:

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:5173`

Run one application at a time:

```powershell
npm run dev:backend
npm run dev:frontend
```

Preview the frontend without backend services:

```powershell
Copy-Item frontend/.env.example frontend/.env
npm run dev:frontend
```

Set `VITE_USE_MOCK_API=true` for the browser preview adapter. Preview OTP verification accepts any six-digit code except `000000`.

## Available Scripts

Run these from the repository root:

| Command | Purpose |
| --- | --- |
| `npm run install:all` | Install frontend and backend dependencies |
| `npm run dev` | Start frontend and backend together |
| `npm run dev:frontend` | Start only the Vite frontend |
| `npm run dev:backend` | Start only the Express backend |
| `npm run build` | Build backend and frontend |
| `npm test` | Run both test suites |
| `npm run typecheck` | Type-check both applications |

You can also run package scripts inside `frontend/` or `backend/` independently.

## API Overview

The backend base URL in development is:

```text
http://localhost:5000/api
```

System endpoint:

- `GET /health`

Implemented matching endpoints include:

- `GET /matching/travel-requests/me`
- `POST /matching/travel-requests`
- `POST /matching/searches`
- `GET /matching/searches/:searchId`
- `POST /matching/searches/:searchId/continue`
- `POST /matching/searches/:searchId/cancel`
- `GET /matching/partners`
- `GET /matching/partners/:requestId`
- `GET /matching/invitations`
- `POST /matching/invitations`
- `GET /matching/invitations/:invitationId`
- `POST /matching/invitations/:invitationId/accept`
- `POST /matching/invitations/:invitationId/decline`

See the [API reference](docs/API.md) for the complete endpoint contract and planned authentication/discovery APIs.

## Testing

Run all tests from the root:

```powershell
npm test
```

Or run individual suites:

```powershell
npm --prefix backend test
npm --prefix frontend test
```

Current verified test status:

- Backend: 5 test files, 15 tests passing
- Frontend: 6 test files, 12 tests passing
- Coverage areas: health endpoint, matching rules, matching service, and frontend utilities

## Architecture

- Frontend and backend are independent applications.
- The frontend owns rendering and user interaction; API calls live in service modules.
- Backend HTTP flow: routes → middleware → controllers → services → repositories.
- Matching logic is isolated in backend matching rules and services.
- API errors use a consistent JSON shape.
- Backend configuration is environment-driven and validated.

Read [Architecture](docs/ARCHITECTURE.md) for design decisions and planned backend structure.

## Security and Data Notes

- Do not commit `.env` files or secrets.
- Browser preview data should not be treated as persistent or secure.
- SMS, email verification, database-backed sessions, refresh tokens, and authorization middleware are required before production use.
- University verification and any future location data should use explicit consent and appropriate retention rules.
- Fare estimates must be clearly identified as estimates because official public APIs are not available from every provider.

## Roadmap

1. Complete authentication APIs and persistent PostgreSQL-backed onboarding.
2. Implement real discovery, notification, and travel-request APIs.
3. Add group lifecycle management and participant permissions.
4. Add real-time group chat and notification delivery.
5. Integrate approved fare-estimation sources or a transparent fare-estimate model.
6. Implement trip status, shared expense calculation, and UPI-based cost-splitting flows.
7. Add profile, privacy, settings, and account management.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API reference](docs/API.md)
- [Development phases](docs/PHASES.md)

## Contributing

1. Create a feature branch from `main`.
2. Keep frontend and backend changes isolated unless an integration requires both.
3. Follow existing TypeScript, validation, and folder conventions.
4. Add or update tests for matching rules and API behavior.
5. Run `npm run typecheck` and `npm test` before opening a pull request.

## License

Add a project license before distributing or publishing the application. Until a license is selected, all rights may be reserved by the repository owner.