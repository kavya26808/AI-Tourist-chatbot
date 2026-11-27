# Button and Navigation Map

| Surface | Label / control | Observed or supported behavior | Destination / data |
|---|---|---|---|
| Main app bar | Hamburger / Open navigation menu | Opens the left drawer. | Drawer overlay. |
| Main app bar | Vizag AI Travel Assistant | Screen title. | No separate action observed. |
| Main app bar | Help Desk/chat icon | Opens the Vizag Help Desk conversation. | Help Desk overlay. |
| Weather/theme row | Dark / dropdown | Opens Dark and Light choices; selecting one changes the app theme. | In-place theme change. |
| Weather/theme row | Language selector | Changes the assistant language. | In-place language selection. |
| Weather/theme row | History icon | Visible in the supplied screenshot. The exact APK destination was not inspected; the web implementation opens its existing chat-history route (or login when signed out). | Chat-history route; APK screen details unresolved. |
| Weather/theme row | Microphone icon | Starts voice input. | Speech recognition; exact permission flow needs runtime testing. |
| Drawer | Profile/avatar | Shows signed-in account and Logout; auth strings indicate Login/Register when signed out. | Profile/account popup; exact signed-out flow unresolved. |
| Drawer | Search places… | Search field in the drawer. Exact submit/navigation behavior is not source-verified. | Request Flutter source or recording before reproducing unverified edge behavior. |
| Drawer | Beaches | Category shortcut. | Chat/recommendation flow; exact state/history behavior not exercised. |
| Drawer | Restaurants | Category shortcut. | Chat/recommendation flow; not exercised against the signed-in session. |
| Drawer | Cafes | Category shortcut. | Chat/recommendation flow. |
| Drawer | Temples | Category shortcut. | Chat/recommendation flow. |
| Drawer | Museums | Category shortcut. | Chat/recommendation flow. |
| Drawer | Parks | Category shortcut. | Chat/recommendation flow. |
| Drawer | Theatres | Category shortcut. | Chat/recommendation flow. |
| Drawer | Nightlife | Category shortcut. | Chat/recommendation flow. |
| Drawer | Hospitals | Category shortcut. | Chat/recommendation flow. |
| Drawer | Transport | Category shortcut. | Chat/recommendation flow. |
| Drawer | New Conversation | Starts a new/cleared conversation. | Main chatbot; persistence semantics need source verification. |
| Main composer | Current Location | Requests GPS; embedded text indicates the location is then used by Bus, Walk, and Bike/Auto/Cab actions. | Location permission/device position; local backend limitations listed in API plan. |
| Main composer | Ask anything about Visakhapatnam… | Enter a general tourist/chat query. | Chat request, then text/cards in the main conversation. |
| Main composer | Microphone | Voice input; microphone permission is declared. | Speech recognition fills/sends the query; exact plugin/error behavior needs runtime permission test. |
| Main composer | Send | Submits the typed query. | Chat response/cards in main conversation. |
| Place card | Open Maps | Opens a map/navigation link. Android manifest queries Maps and supports `geo`/Google navigation intents. | External Maps/browser. |
| Place card | Bus Details | Adds a bus-to-place request to Help Desk and shows APSRTC data or an explicit no-route/error result. | APK `/bus` or `/apsrtc` path; local equivalent is `/transport`. |
| Place card | Walk Details | Adds a walking-to-place request to Help Desk. | `/walking`; the tested hosted request timed out. |
| Place card | Rapido / Uber / Ola | Adds transport/fare request to Help Desk; app offers provider/app links. | `/rapido` dataset and external provider links; local backend has estimates, not live Uber/Ola quotes. |
| Place card | Details | Loads place speciality/details in Help Desk. | APK `/details?place=…`; local `/details` or `/help`. |
| Place card | Write Review | Opens a review dialog; Close discards, Submit saves. | Local review storage plus backend review API are indicated by APK strings. Do not submit a test review. |
| Place card | View Reviews | Adds a reviews request to Help Desk. | APK `/reviews?place=…`; local `/reviews?place_name=…`. |
| Place card | Speak | Reads available place text aloud. | Android text-to-speech. |
| Help Desk | Ask about place… + Send | Sends a follow-up question and appends the backend result to the Help Desk conversation. | Help Desk chat/service path; exact method/payload is not recoverable from AOT strings. |
| Help Desk | Close (X) | Dismisses the overlay. | Returns to main chat. |

## Unverified navigation

The history shortcut is visible in the supplied screenshot, but its destination screen and signed-out auth screens were not safely reachable in the already-signed-in emulator session. Keep the existing backend-backed web history route; do not invent APK-specific history or auth layouts until the Flutter source or recordings are available.
