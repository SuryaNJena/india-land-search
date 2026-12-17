# India Land Search test plan

## Run the suites

Use Node.js 24 from the repository root.

```sh
node --test
node verify.mjs
node build.mjs
```

For the optional import and export parity check, run `node verify.mjs <path-to-Odisha-workspace.zip>` against the separately stored local workspace. The default tests use synthetic or saved public geometry fixtures and make no government portal requests.

## Automated baseline

Characterization tests capture behavior in the current release so changes can be deliberate. Unit tests cover focused logic. The default suite does not certify the future launch scope.

| Tests | Behavior verified | Requirements |
| --- | --- | --- |
| `UT-01`–`UT-02` | Unicode normalization, whole-token matching, and separate surname and full-name flags | BR-03, TR-03 |
| `UT-03` | Source-label evidence and optional local filtering | BR-07, TR-07 |
| `UT-04` | Alternate name orders and multiword middle names | BR-03, TR-03 |
| `UT-05`–`UT-08` | Scoped coverage, jurisdiction attribution, parcel identity, and validated RoR links | BR-04, BR-06, BR-07, TR-03, TR-04, TR-06, TR-07 |
| `UT-09`–`UT-11` | Odia initial combinations, middle names, local-script aliases, and exact occurrence counts | BR-03, TR-03 |
| `UT-12`–`UT-13` | Sequential traversal of the official village list and resuming a failed branch | BR-06, TR-04, TR-08 |
| `UT-14`–`UT-15` | Local lookup of source-backed Odia spellings, language scope, and preserved curated variants | BR-03, TR-03 |
| `CT-01`–`CT-03` | Current sign-in and village rules, matched fields and links, cached source reuse, and unavailable versus zero results | BR-04, BR-06, TR-04, TR-06 |
| `CT-04` | Dated fallback maps stay within the requested village and sheet | BR-05, TR-05 |
| `CT-05`–`CT-07` | Workspace v1 preservation, checksum rejection, and local front-before-back merge | BR-07, TR-07 |
| `CT-08` | The current Bhulekh connector cancels a throttled lookup and suppresses another upstream call during its local cooldown | BR-06, TR-08 |

Keep `CT-01` as the characterization of the signed-in village connector. When anonymous statewide search ships, give its public route its own acceptance test.

## Challenge release acceptance

`tests/demo.test.mjs` checks village-scoped synthetic matching, duplicate khatas, missing and single-sided documents, and map page count. The Actions browser smoke checks location autofill, spelling review, search, and downloaded PDFs under the portable release subpath. It also checks all four Odia spelling combinations, exact local evidence and direct village lookup when the hosted connector is available. The unavailable-index fixture verifies that extended lookup waits for consent, retries the same village on a throttle and stops after 10 villages per batch. It fails on browser errors or outbound traffic. The expected files are one colored map page and four RoR pages for two fictional khatas.

## Pending production acceptance

| ID | Scenario and expected outcome | Requirement |
| --- | --- | --- |
| AT-01 | In a clean signed-out browser, enter a name and select Odisha with no locality. Receive results from a verified statewide index without uploading a file or being redirected to sign in. | BR-01, BR-02 |
| AT-02 | Seed records across multiple districts and simulate a missing or stale district. Report the coverage accurately. An incomplete search must not display a statewide no-match outcome. | BR-02, BR-06 |
| AT-03 | Type a three-part name, review a local-script reversed order, and search. Unchecked suggestions are excluded. Select all and Clear all include and exclude the expected variants. | BR-03 |
| AT-04 | Search a common name with holdings in different villages. Each result shows the approved public fields and the correct plots and official links. An unresolved plot or khata is flagged. | BR-04 |
| AT-05 | Open a matched village map and change sheets. Show a source date for a saved map and an official link if geometry is unavailable. | BR-05 |
| AT-06 | Select two distinct khatas and duplicate a multi-plot selection. Produce one PDF that includes each khata once, with its entire front followed by its entire back. | BR-05 |
| AT-07 | A selected khata has a missing or unmergeable page. Identify the affected khata. Do not present a partial artifact as the complete selected set. | BR-05, BR-06 |
| AT-08 | Repeat public searches under expected peak load. Measure response time, concurrency, debounce/rate-limit behavior, and upstream request volume against agreed targets. | BR-01, BR-06 |
| AT-09 | Simulate a throttled or temporarily unavailable portal with `Retry-After` in seconds and HTTP-date formats. Confirm all acquisition jobs for that portal honor the wait, keep their checkpoints, and resume without duplicating finished villages. Verify an access denial stops acquisition for review. | BR-02, BR-06, TR-08 |
| AT-10 | In a fresh browser, search a village with no person's name or location filters. Verify local-script and known Latin spellings, disambiguate same-name villages, and confirm that selection fills only verified filters. Confirm no land-record portal requests occur during discovery. | BR-08, TR-09 |

## Standalone Odisha lookup acceptance

Start in an empty browser. Use Name matching, pick Bharatpada from labelled village outlines, and open the saved cadastral sheet from Pages. Check the zoom controls inside the map, the official layer menu and exact Plot Info link, two direct report reads, local matching on the saved plot, and reopen and remove all saved items after reload. Test the portable app shell after disconnecting Chromium. The hosted fixtures cover the native layer catalogue, exact identity checks, public session renewal, and denial and throttle handling.

## GitHub Pages smoke check

Serve the static build at a repository subpath. Verify that assets load, village lookup and local workspace import work, and official portal links are visible. With no search API configured, confirm that village lookup sends no requests to Site Worker routes. If live search is enabled, verify the Pages origin and run the signed-out search flow against the configured API.

## Automatic colouring on live village maps

In a consolidated Bhulekh back report, column 8 is a consolidation block number. Columns 9 and 10 contain the plots inside and outside those blocks. The regular report uses column 8 for plot numbers. Reading the block number as a plot number can colour an unrelated parcel and leave the real match blank until Plot Info is opened.

```mermaid
flowchart LR
  Search[Matching khatas] --> Report[Bhulekh back reports]
  Report --> Plots[Plot numbers from the verified report layout]
  Plots --> Map[Exact plot numbers on the open BhuNaksha sheet]
  Map --> Colour[Colour matches when the schedules load]
```

`tests/live-map-matches.test.mjs` covers both layouts, Odia digits, exact subdivisions and exclusion of consolidation block numbers. The browser fixture checks that a map with four matching khatas colours the scheduled parcels before any Plot Info call.

## Plot text beyond the tenant directory

A tenant option contains a listed name and khata. A parcel's Plot Info can also name a parent or co-holder. For Bharatapada sheet 01, the queried parent spelling occurs in plot 43 and the back schedule for khata 150 includes 43, but its tenant options omit that parent. The geometry response supplies an ID and number with empty plot text.

    Open search map → colour tenant-hit schedules → check remaining numbered parcels
    Plot Info name match → colour exact parcel → look up discovered khata → colour scheduled plots

The browser regression must detect a Plot Info match outside the tenant hits and colour a sibling parcel from its khata without selecting any plot. Changing or closing the sheet must stop further background lookups.

## CP1 · Name Matching and demo navigation

Home searches records by name and place. Name Matching manages the spellings
used in a search. It must support Odia input, review variants without a
workspace, and retain the existing rematching rules for imported records.
The standalone demo has a visible exit on every tab. Its brand link returns
to the public homepage, while the embedded tour uses its own controls.

## CP2 · Name review flow

    Name Matching → type or edit names → review spellings → save to this browser
                                                        → use on Home → search records
    Standalone demo → × Exit demo or brand link → normal Home
    Embedded tour   → End tour or Finish        → original page

    Demo or tour → village → reviewed spellings → search hits
                                                    ↓
    Sample PDF ← checked khatas ← Plot Info ← matched parcels

    Real workspace → sheet → optional geographic overlay and reference pin

Run `node --test tests/demo.test.mjs` and the Chromium smoke suite. Clearing
all sample variants should keep the tour on the results step with a route
back to review. Selecting both names should yield five plots. Verify plot
102 opens Khata 10, Back restores plot 102, and plot 108 opens Khata 9.
Review `22-tour-matched-plot.png` in the browser evidence. Only the real
workspace fixture should offer a GeoJSON upload and coordinate pin.

## Manuals and architecture

### CP1 and CP2

The README gives a quick start and a system overview. The user manual explains
tasks using the labels visitors see. The developer guide covers maintenance,
runtime differences, and request boundaries. The changelog distinguishes
tagged downloads from changes already deployed on the live sites.

Use one Mermaid architecture chart in the README. Put the search flow in the
user manual and the source request sequence in the developer guide. Give each
diagram an accessible title and description and describe its flow in prose.

### CP3

Check local links in the changed documents and in the extracted portable ZIP.
Render the three Mermaid diagrams. Build and smoke-test the portable demo.
Check the GitHub release notes against the corresponding tag and compare the
latest tag with the deployed revision before updating the notes.


## Metro motion and interaction feedback

The Field Panorama interface is deliberately flat, so every state change has to show itself: navigation and imports mark the view for a short entrance, sidebar and Home tab indicators glide to the next selection, hover and focus cross-fade the accent, dialogs fade in, and the status bar sweeps while a task runs. Navigation uses the View Transitions API when the browser supports it, with the existing entrance as the fallback. All timings live in `--motion-*` tokens and only opacity, transform, colour, and border animate. `docs/MOTION.md` describes the design.

```mermaid
flowchart LR
  Nav[Navigate] --> Support{View Transitions available?}
  Support -->|yes| Cross[Old and new #view cross-fade and slide]
  Support -->|no, tour, or reduced motion| Fallback[render with view-in]
  Tab[Sidebar or Home tab click] --> Active[aria-current / aria-pressed]
  Active --> Glide[Shared indicator glides to the active tab]
  Motion[prefers-reduced-motion: reduce] -->|disables| Cross
  Motion -->|collapses| Glide
```

| Tests | Behavior verified | Requirements |
| --- | --- | --- |
| `MT-01` | Motion tokens are defined, ordered fast < base < slow, and no rule uses `transition: all` | BR-06 |
| `MT-02` | Every animation name resolves to a `@keyframes` rule, and every rule is used | BR-06 |
| `MT-03` | Reduced motion removes animation, delay, transitions, hover lift, and button press movement while keeping open dialogs visible | Accessibility baseline |
| `MT-04` | `app.mjs` marks views and titles, interaction states transition, and the panorama theme loads after the base sheet | BR-06 |
| `MT-05` | One shared indicator is mounted on the sidebar and Home pivots, includes the accent edge and underline variants, and replaces the old per-tab active background | BR-06 |
| `MT-06` | Navigation uses `startViewTransition` for `#view` when motion is allowed, falls back synchronously for the tour and reduced motion, and the page pseudo-elements are declared in CSS | BR-06, Accessibility baseline |

The reduced-motion override is an accessibility baseline rather than a new business requirement: it removes the motion without hiding content or controls.

The browser smoke check should still confirm that the tour, dialogs, and map remain usable while the entrance animations run, that both tab indicators land on the selected item after a click, and that enabling "reduce motion" in the operating system leaves every control visible and operable without a page transition.

## Assam pilot characterization

- `tests/state-sources.test.mjs`: fixed-host directory, hierarchical code validation, exact Dag selection, bilingual aliases and no invented geometry.
- `scripts/smoke-browser.mjs`: choose Assam district/circle/village, select exact Dag, display available fields, reject an absent Dag, and keep the parcel canvas hidden.
- `tests/sites-asset-compression.test.mjs`: compressed map assets and HEAD metadata remain consistent with the standalone Sites build.
- Optional `node scripts/verify-candidate-contracts.mjs` checks the live public source and production Goa parity; it logs counts and shapes, not owner details.

- Maharashtra: synthetic anonymous same-origin session setup, nested directory, strict village identity, valid vector geometry, exact parcel ID and rejected cross-origin/incorrect parcel responses.

## Atlas handoff · BR-08 / TR-09

- `tests/atlas-directory.test.mjs` checks homonyms, jurisdiction scope, localized menus, missing parents, RI confirmation and explicit tenant pagination. Run alongside `tests/shared-villages.test.mjs` and `tests/state-map-location.test.mjs`.
- `scripts/smoke-browser.mjs` checks visible Odisha selector values for Kapaleswar, explicit tenant pages, Chhattisgarh district selection, parcel or list rendering on Home and Village Maps, and cross-page directory choices with synthetic responses.
- [Source checks and limitations](ATLAS-DIRECTORY.md) describe the separate live checks. Keep personal records out of fixtures and screenshots.

### Directory and parcel selection regressions

- `tests/atlas-directory.test.mjs` covers composed and decomposed Odia text,
  a second locality, duplicate codes and a near match that requires review.
- `tests/state-sources.test.mjs` checks UP coordinate requests, missing
  parcels, incorrect village codes and invalid inputs before Plot Info.
- `scripts/smoke-browser.mjs` checks Balipada across four tabs, confirmation
  through a map menu, and UP taps off-centre on Home and Village maps followed
  by a typed number. It also checks picker hover colour where supported.
  Browser evidence includes `17-balipada-autofill.png` and `18-state-picker.png`.
  The smoke test uses synthetic responses and a placeholder raster.

### v0.1.6 · Shared directories

Run `node --test tests/state-map-location.test.mjs tests/atlas-directory.test.mjs tests/shared-villages.test.mjs`.
Check duplicate Roman equivalents, aliases, different scripts, misspellings,
stale parents, leading zeroes and scoped IDs. Run the full Chromium smoke
against the extracted portable build. Its intercepted directory fixtures
exercise seven states, including Maharashtra reload, a two-village Assam
switch and a retired ID whose label still exists under a different code.
See `19-local-directory.png` in the browser evidence artifact.

### Home coverage banner

```text
Odisha + state sources with directory levels → Home banner → GitHub coverage table
Portal-only states and territories ────────────────────────→ GitHub coverage table
```

Review `20-coverage-*.png` in the Chromium evidence at 320, 390 and 1440 px.
The link must stay visible in both Home modes and lead directly to the
[coverage table](../README.md#state-and-territory-coverage). The demo omits
this banner. When adding a directory, update the table and the expected
alphabetical list in `scripts/smoke-browser.mjs` together.
