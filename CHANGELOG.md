# Changelog

## v0.2.1

- Use **× Exit demo** on any standalone demo tab to return to Home. The label stays visible on phones and the control works with a keyboard.

## v0.2.0

- See the seven live village directories on Home and open the [support matrix](README.md#state-and-territory-coverage) for feature coverage by state.

## v0.1.6

- Choose an official location once and reuse it across four views in all seven live directories. Filter loaded choices in English or local script and review ambiguous matches.
- Fix the Odia spelling comparison that caused an extra confirmation for Balipada. Reuse the verified RI and sheet menu.
- Tap an Uttar Pradesh parcel on Home or Village maps for its highlight and Plot Info. Typed plot numbers still work.
- Match supported dropdowns to the Field Panorama theme and handle viewport changes during navigation.
- Carry forward the district-to-directory handoff and optional Odisha village tenant browser from PR #34.

## v0.1.5

- Add Maharashtra live urban and rural directories, native vector maps and exact parcel selection with official area and available owner text. The relay initializes only an ordinary anonymous session.
- Add Assam's live district, circle, village and Dag-list lookup, bilingual location aliases, patta, land class and area; geometry and ownership remain on the official portals.
- Prevent late Odisha directory callbacks when switching states. Preserve compressed map assets in the shared Sites Worker.
- Document remaining source access limitations and keep live diagnostics opt-in.

- Add Goa live cadastral directory, vector maps, and exact parcel Plot Info with support for multi-plot responses.

- Update Andhra Pradesh's BhuNaksha handoff to the current citizen login and clarify its verification requirement. Use the specific Maharashtra cadastral viewer URL.
- Move India and district navigation above the reference atlas with a visible current location and keyboard-friendly controls.
- Keep a fitted map in view when the screen size changes and preserve manually panned or zoomed views.
- Add reference village outlines for Bihar, Jharkhand, Rajasthan, and Uttar Pradesh, and broaden official state portal handoffs.

## v0.1.4

- The Field Panorama interface has a compact motion layer: view and title entrances, tile hover lift, button press, focused fields, table rows, dialogs, and the task progress sweep. Every effect honours `prefers-reduced-motion`.
- Sidebar and Home tab selection use one shared indicator that glides to the selected item. On mobile the sidebar accent moves from the left edge to the bottom edge.
- Navigation cross-fades and slides the work area with the View Transitions API. The transition layer is click-through, redundant same-page clicks are ignored, and reduced motion, the guided tour, and unsupported browsers use the existing synchronous entrance.
- The Pages bundle now ships the `tab-glide` module, and the browser smoke waits for the incoming page after navigation.
- [Motion design](docs/MOTION.md) documents the tempos, surfaces, and fallbacks.

[Release and portable ZIP](https://github.com/SuryaNJena/india-land-search/releases/tag/v0.1.4) · [Live site](https://suryanjena.github.io/india-land-search/) · [PR #28](https://github.com/SuryaNJena/india-land-search/pull/28) · [PR #29](https://github.com/SuryaNJena/india-land-search/pull/29)

## v0.1.3

- Search villages in English, Odia, Hindi, and other supported local scripts. The shared picker keeps selected villages across tools and asks you to confirm approximate matches to official cadastral directories.
- The atlas includes district reference outlines for all 36 states and union territories. Odisha and Chhattisgarh also offer district-to-village outlines. Low-zoom labels and the closer India view make regions easier to select.
- Chhattisgarh and Bihar have pilot vector cadastral maps and Plot Info. Uttar Pradesh has pilot raster cadastral maps and exact plot highlighting. Jharkhand and Rajasthan offer village suggestions and official portal links.
- Plot Records uses the Field Panorama theme and shades the selected parcel. Odisha shows holders, holding details, and plot schedules when Bhulekh returns the linked RoR.
- Odisha Village Maps opens the selected village without starting a name scan. Copy or enter names and explicitly scan the current sheet to colour matches.
- The Land revenue tab and links from Odisha plot and RoR details open e-Pauti for demand, applicable water tax, payments, and receipts.
- The sidebar wraps at narrower widths and the coordinate pin and plot lookup controls align with their inputs.
- The user manual, developer guide, and state coverage table describe the supported flows. The OCI relay can be deployed through GitHub Actions.

Odisha live name search is village-scoped. Statewide name-only search requires an authorised production dataset. The portable ZIP includes the fictional offline demo and bundled reference data.

[Release and portable ZIP](https://github.com/SuryaNJena/india-land-search/releases/tag/v0.1.3) · [State coverage](README.md#state-and-territory-coverage) · [User manual](docs/USER-MANUAL.md)

## v0.1.2

- A dedicated **Name Matching** editor saves approved spellings locally, provides an Odia keypad, and transfers names to Home.
- Home includes saved Plot Info in its search. Imported workspaces retain their own matching rules.
- The sidebar explains its destinations. The standalone demo has a prominent exit and a brand link back to Home.

[Release and portable ZIP](https://github.com/SuryaNJena/india-land-search/releases/tag/v0.1.2)

## v0.1.1

- Field Panorama updates the layout, guided tour, and name-first search.
- The shared village picker and OpenStreetMap atlas support multiple villages, geographic overlays, and reference pins.
- The paced scan checks individual Plot Info, expands matched khata schedules, and uses separate visual marks for direct and schedule matches. The progress bar supports pause and resume.
- Live Odisha village and plot lookups use the official sources through the hosted adapters. The portable archive includes the offline fictional demo.

[Release and portable ZIP](https://github.com/SuryaNJena/india-land-search/releases/tag/v0.1.1)

## v0.1.0

The first portable release includes fictional examples, local search and
imports, plot and map review, and RoR exports.

[Release and portable ZIP](https://github.com/SuryaNJena/india-land-search/releases/tag/v0.1.0)
