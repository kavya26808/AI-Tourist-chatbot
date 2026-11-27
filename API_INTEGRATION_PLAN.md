# API Integration Plan

## Backend source and configuration

Use the existing FastAPI source in `app/main.py` and the existing SQLite/review/dataset files. Do not create a replacement service or modify the backend unless a verified missing capability requires it. Configure the React client through `VITE_API_BASE_URL`; do not hardcode the APK’s hosted origin.

The APK’s AOT strings contain a hosted backend origin and route patterns. The repository’s local FastAPI API is authoritative for the web app. Use the existing client methods in `frontend/src/services/backend.js` where possible.

## Endpoint mapping

| APK feature / embedded route | Existing FastAPI route | Integration behavior / compatibility gap |
|---|---|---|
| Chat and category search (`/chat` path found) | `POST /chat` | Send JSON `{ "query": "...", "original_query": "...", "language": "English" }`. Render returned `recommendations` as messages/place cards; do not synthesize missing recommendations. |
| Place Details (`/details?place=…`) | `GET /details?place=…&category=…&language=…` (also `GET /help?place=…&language=…`) | Use the real detail response and place specialities. |
| Bus (`/bus?…`, `/apsrtc?…`) | `GET /transport?place=…&language=…` | Path mismatch. Map to the local transport dataset. Local route selection does not accept GPS coordinates or compute a route from a user’s current position; do not label a dataset locality as the user’s GPS location. |
| Walk (`/walking?place=…`) | `GET /walking?place=…&language=…` | Use returned walking records and surface backend errors/timeouts. The local route is place/dataset-based, not a GPS route calculator. |
| Rapido/Uber/Ola (`/rapido?place=…`) | `GET /rapido?place=…&language=…` | Local data provides bike/auto/cab fare estimates and a Rapido app link. It does not provide live Uber/Ola quotes. |
| Reviews (`/reviews?place=…`) | `GET /reviews?place_name=…`; `POST /reviews` | Query parameter differs. Translate the frontend call to `place_name`; submit the existing review payload only after explicit user action. |
| Login/Register (`/auth/login`, `/auth/register`) | `POST /auth/login`, `POST /auth/register` | JSON body `{username,password}`. Keep the existing SQLite-backed authentication; no new auth system. |
| Chat History (`/history/…`) | `GET /history/{username}`, `POST /history/{username}` | Existing API identifies the saved history by username. Preserve the current frontend contract and avoid changing account data during analysis. |
| Maps navigation | Browser Geolocation API; Nominatim geocoding and OSRM-compatible driving/cycling/walking route services | The Map page requests browser permission, geocodes a user-selected destination, and sends coordinates to the routing service only when calculating a route. Geometry, distance, duration, and steps come from that service. The local `/transport` bus dataset has no stop coordinates or live service data, so it is shown as saved route text only, not a GPS-matched route. |
| Current Location control | Browser Geolocation API; no matching local route-calculation endpoint | Clearly distinguish GPS coordinates from backend locality-based route and fare records. Do not pretend `/transport`, `/walking`, or `/rapido` accepts GPS coordinates. |
| Weather row | No weather route found in `app/main.py` | Do not hardcode the APK’s captured weather figures or invent a provider. Request its source/API or render an unavailable state while preserving the UI slot. |
| Open Maps / Speak | Place cards retain their external map link; the dedicated `/map` page uses Leaflet/OpenStreetMap. Speech uses browser synthesis. | No backend change required. Keep place-card map links and the standalone route experience distinct; speech reads actual returned text. |

## Integration sequence

1. Keep the current FastAPI service, datasets, SQLite database, and frontend API base configuration.
2. Reuse the existing chat, auth, history, details, transport, walking, Rapido, and review client functions.
3. Add a thin frontend compatibility mapping only for differences verified above (route name/query key); do not add fake FastAPI endpoints.
4. Request GPS through the browser permission prompt; share coordinates with the route service only for a selected route. Do not claim that backend transit or locality records are GPS-based.
5. Surface backend timeout/error results in the same Help Desk conversation.
6. Validate chat, each card action, reviews GET (not POST), auth/history only with a test account, and the Help Desk follow-up against the local FastAPI server.

## Evidence still needed before claiming a full APK-equivalent integration

- Flutter `lib/` source and `pubspec.yaml` to verify exact HTTP methods, request bodies, chat history semantics, auth screens, and location-to-route behavior.
- A weather provider/API contract, if the weather row is meant to be live.
- A signed-out screen recording or screenshots for Login/Register and Chat History.
- Confirmation that the backend in this repository is the same backend ZIP mentioned in the request; only the repository backend source and APK were available in the workspace.
