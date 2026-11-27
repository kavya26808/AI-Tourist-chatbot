# APK Analysis

## Artifact and method

- APK: `C:\Users\Kavya\OneDrive\Desktop\app-release.apk` (52,764,989 bytes)
- Android package: `com.example.tourist_mobile_app`
- Version: `1.0.0` (version code `1`)
- Minimum SDK: 24; target SDK: 36
- The APK is a Flutter application. Flutter UI and business code are ahead-of-time compiled into `lib/arm64-v8a/libapp.so` (with ARM32 and x86_64 variants); the APK does not contain the original Dart `lib/` source or Flutter layout files.
- Inspection used Android SDK `apkanalyzer`, archive/resource inspection, Flutter AOT string inspection, and runtime screenshots/accessibility dumps from the installed Android emulator app. JADX/Apktool would expose Android/plugin classes and resources, but cannot recover the original Dart widget source from this AOT build.

## Manifest and assets

The manifest declares Internet, fine/coarse location, and microphone permissions. It queries Google Maps and Chrome and supports `http`, `https`, `geo`, and Google navigation intents. This supports the observed map, GPS, and voice controls.

`assets/flutter_assets` contains Flutter manifests, the Material Icons font, Cupertino Icons font, shaders, and notices. It does not contain a tourist photo catalogue or screen/layout definitions. Place-card images therefore appear to be supplied at runtime (the backend chat records include an `image` field).

## Runtime-observed design

The emulator and supplied reference screenshots show a dark navy single-screen chat application:

- App bar: menu, “Vizag AI Travel Assistant”, and a Help Desk/chat control.
- Horizontal weather summary, Dark/Light theme menu, language selector, chat-history shortcut, and voice input.
- Scrollable chatbot messages and large place cards.
- Fixed composer with Current Location, text entry, microphone, and send.
- A left drawer with profile, place search, category shortcuts, and New Conversation.
- A “Vizag Help Desk” overlay with a close button, scrollable conversation, and its own prompt field.
- The welcome state uses a centered AI badge, “Namaste, Explorer!” heading, and supporting text over the ocean-like background.

The initial emulator state displayed a popular-beaches reply with backend-provided place cards. Each card exposes the same eight actions inventoried in [BUTTON_AND_NAVIGATION_MAP.md](./BUTTON_AND_NAVIGATION_MAP.md). The Help Desk appends action prompts and responses to its conversation; Bus, Walk, and Reviews were observed as conversation entries. The Review form contains a name field, 1–5 rating slider, review text area, Close, and Submit. It was inspected without submitting a review.

The emulator returned an APSRTC response with unavailable route/fare fields for Kapuluppada Beach and a no-direct-route explanation. The Walking request timed out against the APK’s configured hosted service during this inspection. This is recorded as a runtime observation, not as intended product behavior.

## Limits of APK-only analysis

1. AOT compilation prevents reliable source-level recovery of widget trees, exact request methods/payloads, and some state transitions.
2. The APK contains a weather summary widget and embedded weather-related symbol names, but no weather endpoint exists in the local FastAPI backend. The observed weather figures cannot be confirmed as live, static, or demo data from the available evidence.
3. Login, registration, and the destination of the visible chat-history shortcut were not inspected: the emulator already had a signed-in session, and resetting app data or logging out would alter that session.
4. The APK embeds a hosted backend origin. The local project source is available in this repository; no separate backend ZIP was attached with the APK.
5. The APK’s `/bus` and `/apsrtc` URL patterns do not match a route in the local FastAPI source. The local route is `/transport`, and it does not accept GPS coordinates.

To settle these limits without guessing, provide the Flutter project’s `lib/` source and `pubspec.yaml` (or screen recordings/screenshots of signed-out login/register, history, weather, and GPS flows). See [API_INTEGRATION_PLAN.md](./API_INTEGRATION_PLAN.md).
