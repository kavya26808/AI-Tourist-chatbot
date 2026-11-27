# Screen Inventory

The reference APK is a single-screen Flutter chatbot with drawers, overlays, and dialogs rather than a conventional multi-page tourist site. “Verified” means observed in the running emulator; “partial” means supported by embedded APK strings or manifest data but not fully exercised.

| Screen / state | Purpose and visible content | Entry / exit | Evidence |
|---|---|---|---|
| Main chatbot | “Vizag AI Travel Assistant” app bar with menu and Help Desk; weather summary, theme and language selectors, history shortcut, and voice input; scrollable chat; fixed Current Location, text, microphone, and send controls. The welcome state says “Namaste, Explorer!” over an ocean-style background. | APK launch; remains the primary surface. | Verified in emulator and supplied screenshots. |
| Chat response / place cards | Backend chat response, text and one or more cards with image, name, rating, type badge, description, maps, transport, details, reviews, and speech actions. Beaches and tourist place cards were visible. | Submit a prompt or select a drawer category; card results remain in the chat. | Verified card layout; initial data returned from the app’s current session. Restaurants are a drawer category; a fresh restaurant query was not sent to avoid changing saved chat history. |
| Navigation drawer | Profile/avatar area, “Online • Knows all of Vizag”, “Search places…”, EXPLORE list, and “New Conversation”. Categories, in order: Beaches, Restaurants, Cafes, Temples, Museums, Parks, Theatres, Nightlife, Hospitals, Transport. | Hamburger button opens; tapping outside or choosing an item closes it. | Drawer and exact labels/order verified. Category query side effects were not exercised. |
| Profile popup | Signed-in state shows the current account and Logout. APK strings also indicate Login/Register states. | Tap the drawer profile/avatar. | Signed-in popup verified; signed-out form layout and transitions not verified. |
| Vizag Help Desk | Overlay with a title/close button, initial GPS/use instructions, scrollable prompt/result conversation, and a bottom “Ask about place…” field with Send. Place action prompts and backend results append to this conversation. | Header Help Desk control or a card action; close button dismisses it. | Verified with Bus, Walk, and View Reviews prompts. |
| Write a Review dialog | Place name, reviewer name, 1–5 rating slider, review text, Close, Submit. | Write Review card action. | Form inspected; not submitted. APK strings indicate reviews can be saved locally and to the backend. |
| Theme menu | Dark and Light options; current mode shown in the weather/theme row. | Tap the theme control. | Dark/Light choices verified. |
| Android permission prompts | Location and microphone access are requested by the app manifest and controls. GPS is used by the app’s own Help Desk instructions for route requests. | Current Location and microphone actions. | Permissions declared; exact grant/denial screen flow not completed. |
| Login / Register | Auth-related labels and success/error strings are present in the AOT binary. | Profile when signed out / account flow. | Partial only: complete field layout and transitions need source or a signed-out recording. |
| Chat History | A history shortcut is visible in the supplied main-screen screenshot, and the APK contains a “Chat History” title and history-related function names. | Tap the history shortcut; destination behavior remains unverified. | Shortcut visibility verified; destination screen not inspected. |

## Screen-specific notes

- Beaches, restaurants, cafes, temples, museums, parks, theatres, nightlife, hospitals, and transport are drawer categories, not proven independent pages.
- The Help Desk displays place-specific answers in a conversational panel, rather than replacing the main chat screen.
- The APK’s weather row displayed temperature, condition, humidity, and wind. The local backend has no weather endpoint; do not hardcode the captured values as current weather.
- Place photos were not packaged as Flutter image assets. Keep rendering backend-provided image URLs and use a neutral fallback when missing.
- The emulator’s walking request timed out against the APK’s hosted backend during testing; reproduce the loading/error state honestly rather than substituting demo route data.
