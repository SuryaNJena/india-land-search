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
