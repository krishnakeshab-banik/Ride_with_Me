# Development phases

| # | Phase | Status |
| --- | --- | --- |
| 0 | Project setup and architecture | Done |
| 1 | Onboarding and Authentication | Frontend complete; backend APIs pending |
| 2 | Home and Discovery | Frontend complete; backend APIs pending |
| 3 | Matching and Invitations | Matching, invitations, accept and decline screens implemented |
| 4 | Group Management and Chat | Not started |
| 5 | Cab Fare Comparison | Not started |
| 6 | Trips and Fare Splitting | Not started |
| 7 | Profile and Settings | Not started |

Each phase follows: study screenshots → identify components → build responsive screens → define APIs → implement backend → integrate → test.

## Phase 1 notes

The website screens follow the supplied mobile designs. Until authentication APIs are provided, the frontend uses a browser-only preview adapter (`VITE_USE_MOCK_API=true`). It is not a production data store and will be replaced by the documented endpoints.

## Phase 2 notes

Home, Explore, travel-request creation, explore filters and in-app notifications follow the supplied designs. Partner listings now come from the matching service. Home feed copy still uses the preview adapter for location and destination prompts. My Trips, Messages and Profile stay as later-phase placeholders because those designs have not been shared yet.
