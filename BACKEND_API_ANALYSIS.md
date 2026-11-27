# Backend API Analysis

This document describes the APIs verified directly from `app/main.py`. The backend is FastAPI and uses CORS for all origins. Authentication is SQLite-based and does not issue a JWT or authorization header.

## API summary

| Endpoint | Method | Purpose | Parameters / JSON | Response | Authentication | Frontend use |
|---|---|---|---|---|---|---|
| `/` | GET | Backend health/root response | None | Backend status or frontend `index.html` | No | Status/root |
| `/auth/register` | POST | Register a traveler | `{"username":"string","password":"string"}` | `{"success":true,"message":"..."}` or HTTP 409/400 | No | Register page |
| `/auth/login` | POST | Verify user credentials | `{"username":"string","password":"string"}` | `{"success":true,"username":"...","message":"..."}` or HTTP 401 | No | Login page |
| `/history/{username}` | GET | Load saved chat history | URL username | `{"history":[]}` | No token; username identifies record | Chat history page |
| `/history/{username}` | POST | Replace saved chat history | `{"history":[...]}` | `{"success":true,"saved":N}` | No token; username identifies record | Chatbot persistence |
| `/chat` | POST | Retrieve tourist answers, place cards and AI fallback | `{"query":"string","original_query":"string","language":"English"}` | `{"recommendations":[...],"language":"...","understood_query":"..."}` | No | Home, Explore, Chat, Budget, Nearby, Map |
| `/translate_text` | POST | Translate text | `{"text":"string","language":"English"}` | `{"text":"...","language":"..."}` | No | Language integration; backend translates chat cards only selectively |
| `/details` | GET | Get speciality/detail information for a place | Query: `place`, optional `category`, `language` | `{"name","rating","details","map_url","specialities"}` | No | Place details |
| `/help` | GET | Place helpdesk/speciality details | Query: `place`, `language` | Same detail shape as `/details` | No | Compatibility/detail fallback |
| `/transport` | GET | APSRTC bus details | Query: `place`, `language` | `{"buses":[...]}` | No | Place details transport panel |
| `/walking` | GET | Walking details | Query: `place`, `language` | `{"walking":[...]}` | No | Place details transport panel |
| `/rapido` | GET | Bike/auto/cab fare details | Query: `place`, `language` | `{"rapido_details":[...]}` or fallback shape | No | Place details transport panel |
| `/reviews` | POST | Submit place review | `{"place_name":"string","category":"","user_name":"Traveler","rating":1-5,"review":"string","visited_date":""}` | `{"success","message","review","summary"}` | No | Place details |
| `/reviews` | GET | Read reviews for a place | Query: `place_name` | `{"success","place_name","average_rating","review_count","reviews":[]}` | No | Place details |
| `/top-rated-places` | GET | Ranked places based on submitted reviews | Query: `limit` 1-50 | `{"success","places":[]}` | No | Reviews page |

## Verified chat response cards

`POST /chat` returns an array of recommendation objects. Card records can contain:

- `message`: plain informational or fallback text
- `name`
- `description`
- `rating`
- `map_url`
- `image`
- `speech_text`

The frontend does not fabricate missing fields. Missing images are replaced with a neutral icon, and missing ratings/prices are omitted.

## Supported categories

The backend recommendation datasets cover:

- beaches
- restaurants
- cafes
- temples
- parks
- museums
- hospitals
- theaters
- pubs

## Authentication behavior

There is no JWT and no protected-page bearer middleware. The backend stores usernames and salted SHA-256 password hashes in `app/tourist_users.db`. The frontend persists the username locally for chat history, profile display and logout behavior.

## Location and mapping

No dedicated geolocation or route-calculation endpoint was found. Browser geolocation is used only after explicit user permission. Nearby and map queries are sent to `/chat`; OpenStreetMap and Leaflet display the map. Coordinates are not invented for place cards. APSRTC, walking and ride details are loaded from `/transport`, `/walking`, and `/rapido`.

## Translation

Supported language values are `English`, `Telugu`, `Hindi`, `Tamil`, `Kannada`, and `Odia`. `/chat` accepts `language` and `original_query`. `/translate_text` accepts `text` and `language`.

## Backend configuration

- Entry point: `app/main.py`
- CORS: all origins, methods and headers
- Frontend static mount: `../../frontend` when that folder exists
- Backend default: `uvicorn app.main:app --reload`
- Default local URL: `http://127.0.0.1:8000`
- Phi-3/Ollama fallback calls `http://localhost:11434/api/generate` with model `phi3`; React never calls Ollama directly.
