# Odisha data sources

India Land Search uses the Local Government Directory (LGD) for village discovery and Odisha's official portals for access to records. Administrative names, geometry, and ownership have separate coverage and access terms.

| Source | Verified contribution and use |
| --- | --- |
| [Local Government Directory](https://data.gov.in/catalog/local-government-directory-lgd) | Odisha village and jurisdiction identifiers. The packaged snapshot contains 51,801 entries, including one separately labelled Bhulekh locality. Confirmed mappings fill the RI and portal code. |
| [Bhulekh Odisha manual](https://bhulekh.ori.nic.in/Bhulekh%20Portal%20User%20Manual.pdf) | Official tenancy, khata, plot, and RoR lookup after choosing district, tahasil, and village. The Bharatapada pilot returned 2,549 tenant options. |
| [Odisha Space Applications Centre Know Your Land](https://www.odishakyl.in/) and [citizen map](https://www.odishakyl.in/mapview.php) | The service describes selecting a point to see location, plot, khata, and owner information for reference. India Land Search links to this map for people who know the property's location. |
| [Bhulekh unique plot ID lookup](https://bhulekh.ori.nic.in/SearchYourPlot.aspx) | Direct official access when someone knows a plot ID. Confirm the identifier type before attempting a ULPIN crosswalk. |
| [Survey of India boundary downloads](https://surveyofindia.gov.in/pages/village-boundary-data-base-of-entire-india) and [2025 catalogue](https://surveyofindia.gov.in/UserFiles/files/Vector%20Data%20Catalog%202025%281%29.pdf) | Lists 52,524 Odisha village polygons across 30 districts and 317 subdistricts. A candidate for point-to-village discovery after checking the reuse terms and crosswalk. |
| [NIC DigiLocker RoR integration](https://informatics.nic.in/news/1085) | Owners can retrieve their own Odisha RoR. Holder-supplied PDF copies can be reviewed locally in India Land Search. |

## Odisha village boundary reference

The public National Water Data Portal release lists its Survey of India village boundary dataset as Open. The bundled rendering extract contains 53,320 simplified shapes across 30 Odisha districts, reprojected from EPSG:7755 to WGS84. The generator keeps locality names and geometry for display. It attaches Bhulekh codes only after a verified LGD, village, tehsil, and district match. Village borders are for geographic reference. A cadastral parcel needs its own verified geographic geometry or extent. [National Water Data Portal](https://nwdp.nwic.gov.in/dataset/village-boundary) · [Survey of India catalogue](https://surveyofindia.gov.in/pages/village-boundary-data-base-of-entire-india)

## Odia spellings

The bundled spelling dictionary contains 81,198 normalized English lookup keys and 83,664 Odia spelling pairs. It comes from the Wikidata, Samanantar, and IndicCorp rows in the pinned Aksharantar Odia training and validation files. The authors release mined pairs under CC0. The generator keeps individual words, filters lower-scoring IndicCorp pairs, and caps each lookup at three spellings. The sources contain common words and named entities. Official parcel records remain the source for recorded owner spellings. [Dataset and terms](https://indicnlp.ai4bharat.org/aksharantar/) · [Research paper](https://aclanthology.org/2023.findings-emnlp.4/) · [Bundled source notice](https://github.com/SuryaNJena/india-land-search/blob/main/dist/name-dictionary-or-NOTICE.txt)

## Production acquisition

No verified public statewide ownership feed was found. The [March 2026 parliamentary reply](https://sansad.in/getFile/annex/270/AS364_nW9rgq.pdf?source=pqars) confirms Bhulekh integration with government agriculture schemes and AgriStack. The [2025 Odisha procurement](https://pc.odisha.gov.in/sites/default/files/2025-03/RFP-25026_07.03.2025_Vol-II.pdf) describes a farmer parcel verification API. The [Government Open Data License](https://data.gov.in/Godl) excludes personal information.

Ask the [Director of Land Records and Survey and DILRMP PMU](https://bhulekh.ori.nic.in/contactus.aspx) about a sanctioned query API or limited feed and the village/RI crosswalk. Confirm approved output fields, geographic coverage, freshness, corrections, reuse terms, and request budgets. A query-only partner API that returns official links could avoid the need for India Land Search to maintain a statewide copy. The [Odisha OGD suggestion form](https://odisha.data.gov.in/Suggest_Dataset) is a separate route for requesting the non-personal crosswalk.

### Draft pilot request

India Land Search is a solo, open-source prototype that helps people locate Odisha land records. Could the Department recommend a supported pilot endpoint for matching approved names to the minimal village, khata, and plot identifiers and an official RoR link? We would appreciate documentation on coverage, permitted outputs, data handling, and operating limits. A non-personal village/RI-to-LGD crosswalk would also improve map and village discovery.

## Odisha district navigation and payments

Clickable district outlines use the Odisha extract of the [geoBoundaries India
ADM2 dataset](https://www.geoboundaries.org/api/current/gbOpen/IND/ADM2/),
attributed to Pathways Data and LGD under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
The derived database is `dist/odisha-district-polygons.json` and is distributed
under that license. Use `scripts/build-odisha-districts.py` with the simplified
GeoJSON from release `1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc`.
India, district, village, and parcel outlines use their respective reference
sources.

[e-Pauti](https://odishalandrevenue.nic.in/OnlineRTrent.aspx) provides the current
land revenue demand, including applicable water tax. Payment confirmation and
[receipt downloads](https://odishalandrevenue.nic.in/KnowTransactionId.aspx)
remain on the official portal.

## Multi-state atlas and village discovery

The district layer uses the National Water Data Portal's open Survey of India
district release dated May 2025. The atlas converts the source CRS EPSG:7755
to WGS84 and simplifies the reference outlines. Odisha uses its existing
geoBoundaries district layer and locality crosswalk. The Chhattisgarh snapshot
contains 28 districts, so districts introduced after the source snapshot may
appear under their predecessor areas. The live cadastral selector follows its
own current directory. [NWDP district release](https://nwdp.nwic.gov.in/dataset/district-boundary/resource/8d9aa2e9-9806-4f26-a4ac-48ba21e9b96d)

The other discovery inputs are NWDP village releases for Chhattisgarh, Bihar,
Jharkhand, Rajasthan, and Uttar Pradesh. All five include simplified village
outlines split by district and names with representative points. The small
outline index identifies districts present in the reference release without
loading the full village-name directory. The four added
layers include 38 Bihar, 24 Jharkhand, 33 Rajasthan, and 75 Uttar Pradesh
districts. Reference identifiers belong to these datasets. The cadastral
menus use their official source codes. English or local spellings are
available where present in the source.
[NWDP village release](https://nwdp.nwic.gov.in/dataset/village-boundary) · [NWDP copyright policy](https://nwdp.nwic.gov.in/footer/copyrightPolicy)

These four new layers were generated from the previously downloaded
NWDP archives. Source archives and SHA-256 hashes:

| Archive | SHA-256 |
| --- | --- |
| `br.zip` | `47f5dd09b8df42bc3266bfb66cb6e01263a43322b62b77dfc11cb669d42673d1` |
| `jh.zip` | `1cae1d3a876be1f9cccf260bdeae2b38d93c02c93df04fb7252eaa97c1033966` |
| `rj.zip` | `2352264c3e64fefe21a99cb1231959c5e5da11e9f97022b1969852b5fc26058b` |
| `up.zip` | `0ea33bfa41638515d4141449a66a249359a38af0f22f16beb532ec4ee8b8a7f3` |

Regenerate these extracts with `python scripts/build-state-geography.py
<archive-directory> --regions br jh rj up` using Python with Shapely and
pyproj. Name the source archives by their region code (e.g. `br.zip`).
The generator prints input hashes and counts. It accepts archives for the
remaining jurisdictions with a matching district reference file; register
a new state in `dist/state-geography.mjs` after verifying the assets and
directory coverage. Review the [state integration checklist](STATE-INTEGRATION-CHECKLIST.md)
before enabling additional live capabilities.

### Additional official handoffs, checked 13 December 2026

| Jurisdiction | Source for the link |
| --- | --- |
| Assam | [ILRMS](https://ilrms.assam.gov.in/) · [BhuNaksha](https://bhunaksha.assam.gov.in/) |
| Punjab | [Village cadastral map](https://jamabandi.punjab.gov.in/CadastralMap.aspx) · [Digital Fard](https://jamabandi.punjab.gov.in/DigitalFard.aspx) |
| Uttarakhand | [Government land records review](https://cdnbbsr.s3waas.gov.in/s3d69116f8b0140cdeb1f99a4d5096ffe4/uploads/2025/07/20250730573715494.pdf) identifies the Bhulekh and BhuNaksha viewers. |
| Dadra and Nagar Haveli and Daman and Diu | [UT services](https://ddd.gov.in/quick-links/) · [DNH official map listing](https://dnh.gov.in/importantlinks/) |
| Manipur | [Land Resources Department](https://www.elandmanipur.mn.gov.in/) links Loucha Pathap and village GIS. |
| Nagaland | [Directorate of Land Records and Survey](https://dlrs.nagaland.gov.in/) links the [land records and digital cadastre](https://www.lrsror.nagaland.gov.in/). |
| Puducherry | [District land records](https://puducherry-dt.gov.in/service/land-records/) · [Nilamagal](https://nilamagal.py.gov.in/public/) |
| Tamil Nadu | [NIC announcement of integrated RoR and FMB](https://cdnbbsr.s3waas.gov.in/s3b5f1e8fb36cd7fbeb7988e8639ac79e9/uploads/2026/03/2026032722.pdf) |
| Arunachal Pradesh | [LISA](https://lisa.arunachal.gov.in/) provides land services and revenue payment. |
| Sikkim | [Official property registration and land services](https://registry.sikkim.gov.in/home/index) |
| Kerala | [Kerala Land Records Modernization Mission cadastral viewer](https://emaps.kerala.gov.in/bhunaksha/kl/homenew.html) |
| Haryana and Telangana | [ISRO Bhuvan cadastral reference coverage](https://bhuvanlite.nrsc.gov.in/kyrdemo/) links state portals for planning and reference. |
| West Bengal | [Land and Land Reforms Department access to map requests](https://coochbehar.gov.in/land-land-reforms/) |
| Mizoram | [e-ram land-service applications](https://eram.mizoram.gov.in/) |
| Lakshadweep | [Revenue Department information](https://lakshadweep.gov.in/department-of-revenue/) |
| Meghalaya | [Directorate of Land Records and Survey contact directory](https://meghalaya.gov.in/index.php/key-contacts/department/39) |


The links offer access to the respective government services. Live API
access, exact parcel joins, and transactional functionality for these
additional sources have yet to be verified. Direct downloads and API
probes timed out during this update. Source terms govern reuse.


## Goa cadastral pilot

The state's official [BhuNaksha viewer](https://bhunaksha.goa.gov.in/bhunaksha/)
supplies location menus, vector parcel geometry and Plot Info on demand.
The [Directorate of Settlement and Land Records](https://dslr.goa.gov.in/)
provides the official records service. Live geometry and exact parcel
lookups passed for two districts on 13 December 2026.
[Verification and known limits](MULTI-STATE-PILOT.md#goa-live-vector-pilot).

## December 2026 state pilots

Maharashtra's official [BhuNaksha](https://mahabhunakasha.mahabhumi.gov.in/27/) supplies public urban/rural directory, vector and parcel fields through its ordinary anonymous session. Assam's [BhuNaksha](https://bhunaksha.assam.gov.in/) and [Dharitree](https://ilrms.assam.gov.in/) supply the observed district/circle/village directory and Dag details but not verified parcel geometry in this integration. Neither source is represented as licensed proprietary data of India Land Search. The contest demonstration links back to the authoritative government service, uses bounded read-only requests, and does not create an ownership index. [Observed source contracts](MULTI-STATE-PILOT.md#assam-and-remaining-sources--13-december-2026).
