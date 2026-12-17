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

## Ride mode and campus email

`PATCH /auth/community` switches Normal and Student mode. Student mode requires a verified campus email. Each campus email can belong to only one account.

`POST /auth/email-otp/request` with `community: "university"` checks the campus domain and rejects an email already used by another verified account.

## Passkeys

Passkey login and registration use the existing Supabase Auth session. The login page can start a passkey ceremony, and a signed-in student can save a passkey for later fingerprint, Face ID, Windows Hello or device PIN sign-in. Email OTP and Google remain available.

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

These endpoints are implemented. Automatic search matches stored travel requests after the search stages finish. Browse lists only requests a traveller has shared while finding a partner, filtered by destination or pickup area.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/matching/travel-requests/me` | Read the signed-in student's saved travel request |
| `POST` | `/matching/travel-requests` | Save the signed-in student's travel request |
| `PATCH` | `/matching/travel-requests/me/share` | Share or unshare the current request so browsers heading to the same location can find it |
| `POST` | `/matching/searches` | Start an automatic partner search, or resume the active one |
| `GET` | `/matching/searches/current` | Read the signed-in student's active search, if any |
| `GET` | `/matching/searches/:searchId` | Read the current search state and any matches |
| `POST` | `/matching/searches/:searchId/continue` | Keep searching for other compatible partners |
| `POST` | `/matching/searches/:searchId/cancel` | Cancel the search |
| `GET` | `/matching/partners` | Browse shared ride requests. Destination, pickup area, date and departure window are optional filters. |
| `GET` | `/matching/partners/:requestId` | Read one partner profile |
| `GET` | `/matching/invitations` | List sent and received invitations |
| `POST` | `/matching/invitations` | Send a pending ride invitation |
| `GET` | `/matching/invitations/:invitationId` | Read one invitation |
| `POST` | `/matching/invitations/:invitationId/accept` | Accept a received invitation |
| `POST` | `/matching/invitations/:invitationId/decline` | Decline a received invitation |

## Groups, chat and contact sharing

These endpoints are implemented. A group is created only when an invitation is accepted. Chat messages and phone sharing are stored with the group. Phone numbers are returned only to a member whose contact request was accepted.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/groups` | List the signed-in student's travel group |
| `GET` | `/groups/:groupId` | Read group formation or details |
| `POST` | `/groups/:groupId/confirm` | Host confirms the travel group |
| `PATCH` | `/groups/:groupId/seats` | Host updates the seat count |
| `POST` | `/groups/:groupId/invitations` | Invite another travel request into the group |
| `POST` | `/groups/:groupId/leave` | Leave the group |
| `GET` | `/groups/:groupId/messages` | Read group chat messages |
| `POST` | `/groups/:groupId/messages` | Send a group chat message |
| `GET` | `/groups/:groupId/contacts` | Read phone requests and shared numbers |
| `POST` | `/groups/:groupId/contacts` | Ask a group member to share their number |
| `POST` | `/groups/:groupId/contacts/:contactId/accept` | Accept a phone request |
| `POST` | `/groups/:groupId/contacts/:contactId/decline` | Decline a phone request |
| `POST` | `/groups/:groupId/contacts/revoke` | Revoke a previously shared number |

## Trips and fare splitting

These endpoints are implemented. A trip opens after a group is confirmed. Fare shares are calculated on the server from the provider fare. Payment itself stays in the traveller's UPI app.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/trips` | List the signed-in student's trips |
| `GET` | `/trips/:groupId` | Read trip details and split status |
| `POST` | `/trips/:groupId/start` | Host starts the trip |
| `POST` | `/trips/:groupId/complete` | Host completes the trip |
| `POST` | `/trips/:groupId/cancel` | Host cancels the trip |
| `POST` | `/trips/:groupId/split` | Create an equal fare split |
| `POST` | `/trips/:groupId/split/paid` | Mark a share as paid |
| `POST` | `/trips/:groupId/split/remind` | Remind unpaid travellers in group chat |
| `POST` | `/trips/:groupId/ratings` | Submit ratings after completion |
| `GET` | `/trips/summary` | Completed journeys and traveller rating for the signed-in student |

## Profile

Profile, preferences and saved locations stay in the browser until account APIs are provided. Updating a profile also refreshes the signed-in student's matching request when one exists.

| Method | Path | Purpose |
| --- | --- | --- |
| `PATCH` | `/matching/travel-requests/me` | Refresh the signed-in student's name, photo and campus details on an existing travel request |
