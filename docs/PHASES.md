# Development phases

| # | Phase | Status |
| --- | --- | --- |
| 0 | Project setup and architecture | Done |
| 1 | Onboarding and Authentication | Frontend complete; backend APIs pending |
| 2 | Home and Discovery | Frontend complete; backend APIs pending |
| 3 | Matching and Invitations | Matching, invitations, accept and decline screens implemented |
| 4 | Group Management and Chat | Group formation, details, chat and contact sharing implemented |
| 5 | Cab Fare Comparison | Frontend complete; live provider fare sources pending |
| 6 | Trips and Fare Splitting | Trips, fare split, UPI handoff, cancellation and ratings implemented |
| 7 | Profile and Settings | Profile, settings, preferences and saved locations implemented |

Each phase follows: study screenshots → identify components → build responsive screens → define APIs → implement backend → integrate → test.

## Phase 1 notes

The website screens follow the supplied mobile designs. Until authentication APIs are provided, the frontend uses a browser-only preview adapter (`VITE_USE_MOCK_API=true`). It is not a production data store and will be replaced by the documented endpoints.

## Phase 2 notes

Home, Explore, travel-request creation, explore filters and in-app notifications follow the supplied designs. Partner listings now come from the matching service. Home feed copy still uses the preview adapter for location and destination prompts.

## Phase 4 notes

Accepting an invitation creates a travel group. My Trips lists that group, Group Formation and Group Details coordinate members, and Messages opens the group chat. Phone numbers stay private until the owner accepts a contact request.

## Phase 5 notes

Compare Cab Prices, vehicle categories, fare breakdown, provider handoff and booking-detail sharing are implemented as website screens. Estimates currently come from a labelled preview model because live Uber, Ola and Rapido fare sources are not connected. Booking and payment still happen in the provider app.

## Phase 6 notes

My Trips lists upcoming, completed and cancelled rides from confirmed groups. Trip details cover start, complete and cancel. Fare splitting uses the provider fare, records who has paid, and opens a UPI app for payment. Ratings are available after the trip is completed.

## Phase 7 notes

Profile, edit profile, travel preferences, saved locations, settings, help and account deletion are implemented as website screens. Profile details stay in the browser until account APIs are connected. Traveller rating and completed journey counts come from trip records. Phone numbers stay private until a contact request is accepted. Blocking is listed in settings and waits for the account service. After login, Settings can switch the signed-in website between White and orange and Orange and black. Login and signup keep the original white and orange theme.
