# India Land Search release checklist

## Challenge release

- [x] Search an Odisha village by English or supported Odia spelling, distinguish same-name villages, and fill verified filters.
- [x] Review local-script and reordered names with Select all and Clear all.
- [x] Run a signed-out fictional name search with no uploads or government portal requests.
- [x] Review colored parcels and download a vector overview filtered to matched sheets.
- [x] Combine both sides of two distinct selected khatas in one PDF. Verify duplicate and missing-side handling.
- [x] Verify browser-local import, workspace checksum, Excel export, and per-plot RoR ZIP.
- [x] Offer direct official routes by map point or known plot ID.
- [x] Document the source history, contributor guide, and reproducible release evidence.
- [ ] Confirm the attendee date and the workshop's exact eight stage labels.

## Historical hosted ownership proposal

The current release supports browser-local imported records and live village-scoped Odisha and pilot-state lookups through the OCI relay. Statewide name-only lookup still lacks a verified production dataset. See the [Pages migration](GITHUB-PAGES-MIGRATION.md) for the supported scope.

- [ ] Obtain a verified production source with sanctioned statewide name-only access and confirm coverage across all 30 Odisha districts.
- [ ] Verify more Odisha portal village and RI mappings and the plot-to-map identifiers.
- [ ] Confirm reuse, freshness, rate budget, rollback, and realistic load.
- [ ] Verify signed-out production lookup, official live plots and maps, and a complete multi-khata packet against the deployed source.
- [ ] Verify production refresh or source health automation once data access is available.

The challenge demo uses fictional ownership records. See the [data sources](DATA-SOURCES.md) and [verification evidence](CODEX-EVIDENCE.md).

## v0.1.5 contest demo checks

- [x] Verified Goa, Maharashtra urban/rural and Assam Dag-list contracts on actual official responses.
- [x] Preserve exact parcel IDs and coverage labels; do not invent Assam cadastral geometry or unavailable owner details.
- [x] 108 offline tests, extracted ZIP smoke, Chromium regression and OCI build check passed before release review.
- [x] Update README coverage, BRD/TRD baseline, source contracts, attribution, guides and evidence.
- [ ] After merge, check GitHub Pages, OCI and Sites against the merged revision; publish tag and verify portable asset.

## v0.1.6 · Shared village selection

- [x] Verify local-script matching, duplicate names, partial menus and stale codes.
- [x] Check UP image selection and Odisha automatic RI resolution.
- [x] Exercise all seven live directory flows with synthetic browser fixtures.
- [x] Update the support summary, user instructions, implementation notes and tests.

For publication, check the PR workflows and the merged Pages and OCI builds.
Publish the matching Sites source, then verify the tagged portable asset.
