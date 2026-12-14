# From a map boundary to an official record

## CP1 · Explain

A district click changed only the atlas. Selecting a village then passed a survey
subdistrict straight to the revenue directory. For example, the Kendrapara
boundary for Kapaleswar says “Kendrapara Sadar”. The corresponding LGD entry
396406 says “Kendrapara”. Other villages share this name. Even a successful
lookup could leave the visible selectors empty while filling manual codes.

Use the [Local Government Directory](https://lgd.gov.in/) and
[Survey of India reference geography](https://nwdp.nwic.gov.in/dataset/village-boundary)
for discovery. Keep portal identifiers separate. Check each choice in its
parent menu, show close spellings for review and clear downstream selections
on navigation. A district alone cannot identify a village.

On 14 December 2026 the public [Bhulekh](https://bhulekh.ori.nic.in/)
directory returned district 19, tahasil 3 and village 79 for this Kapaleswar.
[BhuNaksha](https://bhunakshaodisha.nic.in/) confirmed village 79 under RI 8
(Garapur). Apply this mapping only to the matching reference locality.

Home and Village Maps should expose the same live parcel services. Assam
offers a Dag list. Portal-only regions retain the official handoff. Odisha's
[tenant selector](https://bhulekh.ori.nic.in/Bhulekh%20Portal%20User%20Manual.pdf)
can support explicit, single-village browsing without storing a public index.

## CP2 · Diagram

```mermaid
flowchart TD
  A[Atlas district or village search] --> B[State and district scope]
  B --> C[Reference ID and locality aliases]
  C --> D[Official parent menu]
  D --> E{Unique confirmed choice?}
  E -->|Yes| F[Fill visible field]
  E -->|Uncertain| G[Review suggestions or browse]
  G --> F
  F -->|Next level| D
  F -->|Complete| H[State parcel viewer or official handoff]
  F -->|Odisha and explicit request| I[One page of tenant entries]
```

Each selection cancels obsolete work. Location metadata can be reused.
Tenant pages stay out of durable caches and the public build.

## Resolution rules

The atlas notifies the official form on district polygon clicks and dropdown changes. Odisha uses district aliases, a district-scoped LGD join, local spellings, the revenue hierarchy and an RI hint from the Bhulekh village postback. The hint must list the village in BhuNaksha. Without a hint, inspect at most 24 circles. Existing verified mappings still pass through visible menu checks. A saved code missing from a menu requires a new selection.

For other live directories keep codes as strings. Check a remembered path against the current menus. For a missing intermediate level, inspect at most 12 branches within the current parent and require a single result. In Bihar a circle can identify the subdivision. In Chhattisgarh a village can identify its revenue circle. UP village codes can disambiguate a tehsil. Keep similar spellings as suggestions. Review ambiguous locations, survey types and categories before proceeding.

## Live sample checks · 14 December 2026

The OCI API returned the following samples. Counts describe a single response and may change. The browser regression uses synthetic data separately.

| State | Sample | Result |
| --- | --- | --- |
| Odisha | Kapaleswar, Kendrapara | Three sheets, 1,774 features on 01. The village postback returned RI 8 before tenant mode. |
| Chhattisgarh | Tangarghat | 1,365 features |
| Bihar | Ajitnagar, Narpatganj, special survey | 114 features |
| Uttar Pradesh | Agra district, village 124649 | Extent and HTTP 200 PNG (163,123 bytes) for 14600766124649 |
| Goa | Bardez, village 40113000 | 5,579 features |
| Maharashtra | Rural, 07 / 09 / 270700090076960000 | 26 features |
| Assam | Dhubri, 020101010810001 | 761 Dags, no parcel geometry |

These checks do not certify statewide availability. Government menus, spellings and administrative units can change. A district selection never determines a unique village by itself.

## CP1 · Balipada handoff

The Ganjam boundary for Balipada (412563) gives Brahmapur Sadar. The LGD
directory identifies the revenue tehsil as Kukudakhandi. The live Bhulekh
menus returned 5 / 23 / 26 on 14 December 2026. The village postback
identified RI 6, and the corresponding BhuNaksha menu listed village 26
with six sheets. This is a regression example, not an alias to hard-code.

Unicode normalization decomposes Odia letters with nukta. The transliterator
can insert an extra vowel before the detached mark. That changed both the
tehsil and village comparison keys and made the only official match look
uncertain. Completing the separate map form also left the original suggestion
waiting. UP can use the census village identifier in the tehsil menu.

## CP2 · One selection across the two directories

```mermaid
flowchart TD
  A[Boundary or village finder] --> B[LGD district and tehsil scope]
  B --> C[Compare official labels and Odia romanizations]
  C -->|One unambiguous path| D[Shared Bhulekh village code]
  C -->|Several paths or spelling uncertain| E[Confirm once]
  E -->|Suggestion or corresponding directory choice| D
  D --> F[Bhulekh search and RoR]
  D --> G[Resolve RI and check map menu]
  G --> H[Fill official fields and open sheet]
  G -->|Unresolved RI| I[Keep confirmed parents and ask for RI]
```

## CP1 · Selecting a plot in Uttar Pradesh

The UP viewer displays a WMS image. The existing canvas hit test only runs
for states with local polygons. A tap on the image therefore never requested
Plot Info. The [official viewer](https://upbhunaksha.gov.in/) uses
`MapInfo/getPlotAtXY` for this. On 14 December 2026 the centre of the
village image for 146 / 00766 / 124649 returned plot 261, the same village
code and a nonempty Plot Info response. No holder data was retained.

The native state picker can also paint the active row in system blue.
Use the theme for selectable rows where the browser supports a customizable
select, preserving native interaction and high contrast mode elsewhere.

## CP2 · One UP selection path for Home and Village maps

```mermaid
flowchart LR
  A[Tap rendered image] --> B[Scale to native extent and invert Y]
  B --> C[UP point lookup]
  C --> D{Valid parcel in this village?}
  E[Enter plot number] --> F[UP number lookup] --> D
  D -->|Yes| G[Fetch Plot Info by number]
  D -->|No| H[Clear highlight and explain]
  G --> I[Paint official parcel overlay and show details]
```

A new selection cancels the previous lookup. The map coordinates describe
the public sheet only. A device location is never needed.

## CP1 · Shared location matching in v0.1.6

The atlas and official directories use different IDs, scripts and levels.
A cross-script match could appear only as a suggestion. Manually chosen
paths disappeared on reload or were indexed by state alone. A later choice
could also overwrite the path of an unrelated atlas village. All seven live
directories need scoped comparison, explicit review of uncertainty and a
way to retain confirmed paths without storing parcel or tenant data.

## CP2 · Verify one level at a time

```mermaid
flowchart TD
  A[State and reference village or manual selection] --> B[Read current official menu]
  B --> C{Saved or authoritative ID?}
  C -->|Present in this branch| D[Select option]
  C -->|Stale| F[Review choices]
  C -->|None| E{Unique name or transliteration?}
  E -->|Yes| D
  E -->|No| F
  F -->|Choose a suggestion or menu item| D
  D -->|More levels| B
  D -->|Complete| G[Remember active location on this device]
  G --> H[Reuse in Home, maps, plots and records]
  H -->|Reopen| B
```

Keep leading zeros. Only a unique result can advance without confirmation.
Use the existing Odisha revenue-circle check and state-specific ID mappings.
External portal handoffs cannot supply an in-app directory.
