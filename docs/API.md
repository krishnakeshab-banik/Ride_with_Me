# API reference

Base URL (development): `http://localhost:5000/api`

Errors always use:

```json
{ "error": { "code": "STRING_CODE", "message": "Human readable message", "details": null } }
```

## System

### `GET /health`

Returns service status. No authentication.

```json
{ "status": "ok", "service": "ride-with-me-api", "uptimeSeconds": 12, "timestamp": "2026-12-12T12:00:00.000Z" }
```

## Phase 1 — planned authentication endpoints

These are the contracts the frontend is ready to call. They are **not implemented** until the APIs are provided.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/auth/otp/request` | Send a phone OTP for signup or login |
| `POST` | `/auth/otp/verify` | Verify phone OTP and return a session |
| `POST` | `/auth/email/request` | Send an email OTP for campus or general verification |
| `POST` | `/auth/email/verify` | Verify email OTP |
| `POST` | `/users/me/onboarding` | Persist the completed onboarding profile |
| `GET` | `/users/me` | Return the signed-in user |

Until these endpoints exist, keep `VITE_USE_MOCK_API=true` in `frontend/.env`.

## Phase 2 — planned discovery endpoints

These contracts match the home and discovery screens. They are not implemented until the APIs are provided.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/discovery/home` | Home feed for the signed-in student |
| `GET` | `/discovery/requests` | Open travel requests, filtered by the explore query |
| `POST` | `/travel-requests` | Create a travel request |
| `GET` | `/notifications` | In-app notification list |

## Matching

These endpoints are implemented. They use the same eligibility rules for automatic search and manual browsing. A search result is returned only after the backend evaluates stored travel requests.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/matching/travel-requests/me` | Read the signed-in student's saved travel request |
| `POST` | `/matching/travel-requests` | Save the signed-in student's travel request |
| `POST` | `/matching/searches` | Start an automatic partner search |
| `GET` | `/matching/searches/:searchId` | Read the current search state and any matches |
| `POST` | `/matching/searches/:searchId/continue` | Keep searching for other compatible partners |
| `POST` | `/matching/searches/:searchId/cancel` | Cancel the search |
| `GET` | `/matching/partners` | Browse compatible travel requests |
| `GET` | `/matching/partners/:requestId` | Read one partner profile |
| `GET` | `/matching/invitations` | List sent and received invitations |
| `POST` | `/matching/invitations` | Send a pending ride invitation |
| `GET` | `/matching/invitations/:invitationId` | Read one invitation |
| `POST` | `/matching/invitations/:invitationId/accept` | Accept a received invitation |
| `POST` | `/matching/invitations/:invitationId/decline` | Decline a received invitation |
