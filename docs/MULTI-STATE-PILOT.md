# Multi-state source pilot

## CP1 Explain

Keep the existing journey from village and name review to matched parcels and
government records. Start with Chhattisgarh, Bihar, Jharkhand, Rajasthan and
Uttar Pradesh. Enable each live capability when its source and identifier
mapping are verified. Provide official map and records links for blocked steps.

## CP2 Diagram

```mermaid
flowchart LR
  H["Home or record tools"] --> S["Selected state"]
  S --> M["Verified source adapter"]
  S --> P["Official map and records"]
  M --> V["Village and parcel viewer"]
  V --> R["Official record link"]
```

## CP3 Acceptance

- The five state entries route to the intended official sources.
- The relay accepts only configured states and hierarchical selection codes.
- Leading zeros survive state menu and map requests.
- Parcel rendering uses exact source parcel IDs and labels the source.
- A source failure stays visible and retains official links.
- Odisha and the fictional demo keep their existing search behavior.

## CP4 Verified source coverage

| State | Pilot coverage | Remaining step |
| --- | --- | --- |
| Chhattisgarh | In-app village maps, highlighting by exact khasra number, Plot Info, and a deep link to Bhuiyan's exact khasra record. | Validate the village name-search service and B-I/P-II document labels. |
| Bihar | In-app village maps, highlighting by exact plot number, and Plot Info. | Complete the holder-name search and security code on BiharBhumi. The automated name-to-map join is still unverified. |
| Jharkhand | Official Jharbhoomi Register-II and BhuNaksha links. | The BhuNaksha map and parcel responded in Windows with ordinary OS TLS. The relay's Node TLS rejects the map host. Jharbhoomi requires user verification. |
| Rajasthan | Official Apna Khata and BhuNaksha links. | Apna Khata requires permission to reproduce its contents. The official public viewer returned 503 during testing. |
| Uttar Pradesh | Tap the village map image or enter a plot number for a highlight, Plot Info and UP Bhulekh handoff. | The public raster path supports one plot highlight at a time. Bulk vector geometry and the name-to-map join remain unverified. |

Manual source checks used Adhchara in Chhattisgarh, Azamnagar in Bihar, Barkani
in Jharkhand, and Akbarpur in Uttar Pradesh. The relay does not index owners.
Government links leave verification and document access on the state portals.

- [Chhattisgarh BhuNaksha](https://bhunaksha.cg.nic.in/bhunaksha/) and [Bhuiyan](https://bhuiyan.cg.nic.in/)
- [Bihar BhuNaksha](https://bhunaksha.bihar.gov.in/10/indexmain.jsp) and [Jamabandi](https://emutation.bihar.gov.in/biharBhumireport/ViewJamabandi)
- [Jharkhand BhuNaksha](https://jharbhunaksha.jharkhand.gov.in/) and [Jharbhoomi](https://jharbhoomi.jharkhand.gov.in/MISRegister2/DistrictMap.aspx)
- [Apna Khata policy](https://apnakhata.rajasthan.gov.in/privacy_policy.html) and [Rajasthan BhuNaksha](https://bhunaksha.rajasthan.gov.in/Viewmap/)
- [UP BhuNaksha](https://upbhunaksha.gov.in/) and [UP Bhulekh](https://upbhulekh.gov.in/)

The Pages deployment needs the updated OCI image for the new
`POST /api/state-maps` route. The Sites build bundles this route. The portable
build links to the official portals and retains its offline workspace tools.

## State-aware location discovery

### CP1 Explain

The atlas currently opens district polygons only for Odisha. Village suggestions
use one Odisha directory even when another state is selected, and shared village
selection can carry Odisha identifiers into other state tools.

### CP2 Diagram

```mermaid
flowchart LR
  S["Selected state"] --> G["State geography and available layers"]
  G --> A["District and village atlas"]
  G --> V["Village suggestions"]
  A --> C["State-scoped selected village"]
  V --> C
  C --> P["State-specific records and map adapters"]
```

### CP3 Coverage

- Chhattisgarh exposes sourced districts and a reference village directory.
- Identical locality IDs in separate states retain separate selections.
- Shared tabs use the selected state's capabilities and labels.
- Odisha's verified portal crosswalk and lookup remains available.

## CP4 Evidence for location discovery

The five pilot directories were built from open NWDP geography, with 20,335
named Chhattisgarh entries and searchable catalogs for Bihar, Jharkhand,
Rajasthan and Uttar Pradesh. Reference village boundaries load on demand in
Odisha, Chhattisgarh, Bihar, Uttar Pradesh, Jharkhand and Rajasthan where
available. See [directory resolution](ATLAS-DIRECTORY.md) for current behavior. The shared discovery and official lookup controls carry
the selected state. See the [state integration checklist](STATE-INTEGRATION-CHECKLIST.md)
for the remaining steps toward full parity for every state.

## Village handoff and OCI deployment

### CP1 Explain

A reference village may have English geography names while the cadastral
directory uses local-script names and different administrative codes.
Village Maps needs a verified crosswalk and an active village among the saved
selections. The atlas needs the same theme as the surrounding panels.

### CP2 Diagram

```mermaid
flowchart LR
  Ref["Selected reference village"] --> Join{"Verified official path?"}
  Join -->|Yes| Map["Load cadastral map"]
  Join -->|Partial| Menu["Prefill verified levels and ask for remaining values"]
  Main["GitHub Actions on main"] --> Check["Build and smoke-test API image"]
  Check --> Gate["Protected OCI environment"]
  Gate --> SSH["Restricted VM deploy command"]
  SSH --> Health["Restart, verify or roll back"]
```

## CP4 Evidence for village handoff

The public Chhattisgarh directory maps Tangarghat, reference village 434821,
to Raigarh 41, Tamnar 08, Dhaurabhanta 03 and Tangarghat 289. Verified map
`410803.289` returned 1,365 parcels. Adhchara has a separate verified crosswalk.
Chhattisgarh reference districts have a cadastral district crosswalk. The app
offers manual confirmation when a lower-level code has no verified match.

The Actions workflow checks the OCI image on each applicable PR. Production
deployment is enabled only once the restricted SSH identity and environment
are configured. See the [OCI deployment runbook](../backend/deploy/oci/README.md).

## Explicit map searches and local-script village matching

### CP1 Explain

Village Maps should load geometry without starting a holder search. Reference
names can differ by spelling and script from government location menus.

### CP2 Diagram

```mermaid
flowchart LR
  V["Open Village Maps"] --> G["Load cadastral geometry"]
  G --> F["Enter or copy names"]
  F --> C["Click Search plot names"]
  C --> S["Check parcels on the open sheet"]
  I["Village spelling in English or local script"] --> K["Rank exact, transliterated and close suggestions"]
  K --> A["Confirm the official location"]
```

### CP4 verification

The shared village finder now ranks exact, transliterated and approximate
spellings. Boundary-to-directory suggestions use that same ranking. A
verified official code or literal unique name can prefill a selection.
Approximate choices require confirmation. The Odisha map viewer requires
intentional name scanning and restricts it to the open sheet.

## Candidate cadastral sources, 13 December 2026

The Andhra Pradesh viewer moved to the official [BhuNaksha LPM landing
page](https://bhunaksha.ap.gov.in/bhunakshalpm/28/index.jsp). Its previous
PLP URL returned HTTP 404. The current landing page returned HTTP 200 and
links to the citizen login form, which requests mobile OTP and CAPTCHA
verification. The app opens that official flow for the user. The public
relay rejects Andhra Pradesh requests before contacting a portal.

Public-viewer probes use fixed HTTPS URLs, a bounded request time and size,
and no account credentials. Run `node scripts/probe-state-map-sources.mjs`
when investigating a candidate. A reachable landing page or recognizable
client script is only initial evidence. Enable an API adapter after observing
and verifying its location menus, actual village geometry, and exact plot
lookups in representative villages.

### Goa live vector pilot

The public [Goa BhuNaksha viewer](https://bhunaksha.goa.gov.in/bhunaksha/)
declares state code 30 and four location levels. `ScalarDatahandler` OP 2
provides the cascading directory, and `getVVVVExtentGeoref` and
`getVillageGeoJSon` provide native sheet geometry. The OP 5 plot response
contains a `plots` array. The adapter preserves the trailing selection
comma and accepts only a unique exact matching plot and village GIS code,
with an explicit parcel ID when the map selection identifies it.

The [live verification run](https://github.com/SuryaNJena/india-land-search/actions/runs/49090557691/job/151005849108)
verified Aldona (Bardez, North Goa, 5,579 parcels) and Arossim (Mormugao,
South Goa, 4,069 parcels), including exact parcel ID, village GIS code and
nonempty Plot Info. A Margao sheet returned empty geometry; the app reports
that no parcels were returned. The cadastral directory lists Kushavati
district as well, which may differ from the dated reference district layer.
Goa's government records portal is linked separately. The pilot has no
holder-name index, verified village-reference crosswalk, or exact RoR URL.

### Candidate access findings

The [initial public viewer probe](https://github.com/SuryaNJena/india-land-search/actions/runs/49079830867/job/150972085653)
confirmed Goa's HTTP 200 response and the legacy NIC menu. Maharashtra
redirected, Gujarat timed out, Kerala presented an expired TLS certificate,
and Rajasthan and Jharkhand timed out from the runner. The
[Assam public-client inspection](https://github.com/SuryaNJena/india-land-search/actions/runs/49090741648/job/151006426048)
returned HTTP 200 and its JavaScript entry point, with no recognized
public cadastral endpoint paths from the bounded source inspection. These
states retain their official links. Additional public API qualification
requires an observed location and parcel contract.

The candidate probe workflow is manually dispatched. Its default checks
only public viewer pages and bounded script metadata; the optional
`Goa --goa-live` command runs the two-village contract check when needed.

## Assam and remaining sources — 13 December 2026

The [public viewer observation](https://github.com/SuryaNJena/india-land-search/actions/runs/49094269924/job/151017541528) confirmed Assam's district, circle and village menus and Maharashtra's newer REST interface. The [adapter and deployment check](https://github.com/SuryaNJena/india-land-search/actions/runs/49094803730/job/151019255057) independently returned 27 Assam districts, eight Dhubri circles, 102 villages for the chosen circle and all 761 Dag records for Rouwa 1M Khand. Both production deployments also returned 5,579 Goa parcels with HTTP 200; the OCI relay returned the expected Pages CORS origin.

### Assam — live directory and Dag records (partial pilot)

The fixed public origin is [Assam BhuNaksha](https://bhunaksha.assam.gov.in/). The observed routes are GET `/bhunakshaBackEnd/proxy/districts`, POST JSON `/bhunakshaBackEnd/proxy/circles` with `dist_code`, POST JSON `/bhunakshaBackEnd/proxy/villages` with `circle_code`, and POST JSON `/bhunakshaBackEnd/proxy/getAllDagsFromDharitree` with `dist_code` and `location` (the full village code). Directory entries contain code/value pairs; the Dag result has a data array. The app retains the original hierarchical codes, matches bilingual location aliases, and displays the exact Dag number, patta number/type, land class and area units when provided. It does not cache owner records or claim that a Dag match proves ownership. The public map's WMS capabilities call returned HTTP 500 and includes authorization parameters and an upstream WMS URL. The app does not copy those parameters or relay arbitrary URLs. Geometry and owner information therefore remain official-portal features, not verified integrated features.

### Other candidates

| State | Observation | Next qualification requirement |
| --- | --- | --- |
| Maharashtra | Public anonymous session, urban/rural directory and vector geometry; exact rural Plot Info verified | Broader representative village coverage and record-of-rights links |
| Punjab | Public ASP.NET cadastral map returned 200; district selection returned an asynchronous form postback and tehsil options | Verify village/map output and any required session/verification |
| Manipur | Flutter village GIS shell returned 200 | Establish available public village/parcel data and source terms |
| Kerala | Expired TLS certificate | Valid official TLS endpoint |
| Nagaland | Certificate hostname mismatch | Valid official HTTPS hostname |
| Gujarat, Jharkhand, Rajasthan, Uttarakhand, Madhya Pradesh, Himachal Pradesh | Timed out from the bounded runner probes | Reachable official public service and verified source contract |

No TLS verification is disabled. No CAPTCHA, OTP, login, or rate limit is bypassed. The candidate workflow is opt-in after qualification; the default tests remain synthetic/offline.

### Maharashtra — live urban and rural vector pilot

The official viewer's ordinary public session is required: a same-origin HTTP 302 from `/27/` sets a session cookie, then the same path returns HTTP 200. The isolated relay performs only this public initialization (at most three requests), preserves freshly issued cookies in memory for the scoped lookup, rejects any redirect outside the exact public viewer paths, and respects rate limits. No credentials or tokens are saved or copied. The [successful session verification](https://github.com/SuryaNJena/india-land-search/actions/runs/49095029158/job/151019953004) confirmed the nested `rest/VillageMapService/ListsAfterLevelGeoref` directory, `rest/MapInfo/getVVVVExtentGeoref`, `rest/VillageMapService/kidelistFromGisCodeMH`, `rest/MapInfo/getVillageGeoJSon` and `rest/MapInfo/getPlotInfo` at the fixed official origin. In the Akot urban test, the source returned 1,393 plot-list entries, 7,344 geometry features including multipolygons, and an exact plot identity response for a selected parcel. A map may contain several polygons with the same plot number; matching is by exact GIS and parcel ID, and an ambiguous plot detail retains the official viewer link rather than returning another parcel. The [rural browser observation](https://github.com/SuryaNJena/india-land-search/actions/runs/49095510458/job/151021495422) established the RVM prefix (urban uses UCM). The [rural adapter check](https://github.com/SuryaNJena/india-land-search/actions/runs/49095912417/job/151022719801) confirmed the Amadapur village selection in Amravati, 26 geometry features, an exact matching plot ID, and returned area and owner text. The same run encountered a body-read timeout on the large urban sheet; the adapter now allows a bounded 25-second vector deadline while retaining the 8 MiB size limit. Exact plot responses with empty owner text display the official area if returned and a clear missing-owner notice rather than rejecting the identified parcel.

**Final live validation:** the [post-fix contract run](https://github.com/SuryaNJena/india-land-search/actions/runs/49096166345/job/151023539958) returned all 7,344 Akot urban geometry features with exact plot identity, official area present and empty owner text, and all 26 Amadapur rural geometry features with exact identity, area present and nonempty source info. Assam again returned all 761 Dags. Both deployed PR #32 runtimes returned 5,579 Goa parcels. The live diagnostic is manual-only; offline tests remain the default.
