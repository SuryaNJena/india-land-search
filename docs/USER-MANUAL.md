# India Land Search user manual

[Open GitHub Pages](https://suryanjena.github.io/india-land-search/) or use [ChatGPT Sites](https://landreview-odisha.thinwave16.chatgpt.site/).
You can start a live Odisha lookup without importing a workspace. Use **Take a
tour** to practise with fictional records. The standalone demo also opens from
the URL printed by the portable ZIP. Choose **× Exit demo** in the header or
select the India Land Search logo to return to Home.

### Try the sample search

Choose **Find sample village** and select **Anandapur Sample**. Choose
**Review name variants**, check the spellings and select **Search loaded records**.
Choose **Show matches on map**, then select a highlighted plot. For example,
plot 101 belongs to Khata 9. Open its sample Record of Rights (RoR) and download
both pages. You can check both khatas to combine them into one PDF.

The sample sheet has no geographic coordinates. Reference pins and GeoJSON
imports are available outside the demo on workspace sheets.

## Find land records by name

The banner on **Home** lists states with live village directories. Open the
[GitHub support matrix](../README.md#state-and-territory-coverage) to check
which maps, plot details and records are available for each state or territory.

1. Open **Home**. Choose **Find villages** to start with a place or **Start with a name** for the guided search.
2. Enter a name or surname. Check the suggested spellings and name orders that match your intent. **Name Matching** lets you type in Odia, edit the list, and save it in this browser. Select **Use on Home** to carry the reviewed list into your search.
3. Type a village name or find it on the atlas. In Odisha, click a district to see its villages, or use the district dropdown. Select one or more villages. If there are several possible official matches, verify the district and tahasil before choosing.
4. Run the search. For a live Odisha search, use the selected villages. To search loaded or saved records, choose the state and filter by location as needed.
5. Open a matching khata, inspect an individual plot, or open the linked BhuNaksha map. Compare the spelling and record details with the official source.

```mermaid
flowchart TD
  accTitle: Find and verify a land record
  accDescr: Choose a starting point, resolve a village, then review the source record and the relevant map or report.
  start{"What do you know?"}
  start -->|"Name"| names["Review names and spellings"]
  start -->|"Village or map area"| place["Find a village"]
  start -->|"Plot or khata number"| exact["Open Plot Records or Records of Rights"]
  names --> place
  place --> get["Search selected villages"]
  exact --> inspect["Verify the locality and inspect the source"]
  get --> inspect
  inspect --> output["Save a map or export the RoR"]
```

## From a boundary to an official map

1. In **Home** or **Village Maps**, select a state and click a district or use the district list. The district sets the scope. Where outlines are available, click a village or use the village finder.
2. Check the **Cadastral map** panel on Home or the official directory in Village Maps. Verified selections fill automatically. Review suggested spellings against the district and tehsil. If there are multiple matches, choose the correct entry. You can still browse the official menus.
3. Choose the remaining category in Maharashtra, survey type in Bihar or sheet in Goa when prompted. For a completed location the app opens the parcel viewer. UP uses an official image. Assam shows a Dag list. The atlas boundary is geographic context and cannot establish a parcel boundary.
4. To browse Odisha names, select a verified village on Home. Expand **Browse village tenants · Bhulekh**, choose one village and press **Show tenants**. Use **Previous** and **Next** for pages of 25 entries. Khata numbers appear when usable. Entries may repeat. Closing the panel clears the displayed names. A named search still returns only matching entries.

The portable build has no live relay. It retains its local reference data, saved sheets, and official portal links.

## Read a plot, a map, or a RoR

| Task | Where to go |
| --- | --- |
| Find a known plot | Open **Plot Records**, choose the village and sheet, and enter the plot number. The map shades the matching parcel when the sheet is available. Expand **Recorded holders and holding details** or **RoR plot schedule** to read its linked Bhulekh record. |
| View a village or sheet | Open **Village Maps**. Use the atlas for village boundaries and reference pins. Open its BhuNaksha sheet for exact plot numbers, native coordinates, and PDF export. |
| Inspect coloured results | Open **BhuNaksha village map** from a name search. A filled parcel has a direct text match. An outlined parcel belongs to a matching khata schedule. Progress appears as Plot Info is checked. Use **Pause** and **Resume checking** as needed. |
| View or print an official RoR | Open **Records of Rights**, choose a village, and enter the khata number. Choose **Load front and back**, then **Print both sides / Save PDF**. In live search, selected khatas can be printed together where both official reports are available. |
| Export imported records | Choose **Plot Records** for an Excel export, **Village Maps** for matched sheet PDFs, or **Records of Rights** for selected saved PDF documents. |
| Add verified geographic parcels | Under **Parcel overlay on the atlas**, add WGS84 GeoJSON for the current sheet with its `giscode` and official parcel IDs or plot numbers. The atlas can also show an official geographic layer where available. |

The shaded parcel is a map reference. Confirm the plotted parcel and recorded
holders against the official source. A name in a parent field also counts as a
text match. Expand **Jaati · as recorded** where the native Plot Info provides it.

## Pay Odisha land revenue or find a receipt

1. Open **Land revenue** from the sidebar, a plot, or a RoR. The holding summary shows the district, tahasil, village, and khata when you opened it from a record.
2. Choose **Open e-Pauti payment**. Enter the holding on e-Pauti and review the demand, including water tax where the portal lists it.
3. Enter the CAPTCHA and complete the payment on the official site. Use **Check payment status or download a receipt** to retrieve the receipt.

e-Pauti opens its own form. A tested link carrying the four holding fields
opened with the fields empty. The portal handles the confirmation and
transaction. [Official e-Pauti guide](https://odishalandrevenue.nic.in/OLRP_UserManual.pdf)

## Manage records on this browser

- Choose **Import records** for an India Land Search ZIP, compatible JSON, or an Excel workbook with a **Plots** tab. Review the imported rules under **Name Matching** and use **Apply and rematch** after editing them.
- Successful live lookups appear in **Workspace**. Filter by type, reopen an item, or select items and choose **Remove selected**.
- **Back up workspace** exports the imported workspace and its saved files. The standalone lookup list and saved search names are separate browser stores.
- Bring a backup ZIP to another device or site address with **Import records**. Keep copies of any exports you need independently.

## Motion and reduced motion

Tab selection glides between items in the sidebar and on Home. Navigating between pages cross-fades and slides the work area while the sidebar and header update immediately. The app follows your device's reduced-motion setting: the page transition is skipped and the indicators update without movement. Dialogs, results, and controls remain visible either way. [Motion design](MOTION.md)

## Troubleshoot

| Symptom | What to check |
| --- | --- |
| No live statewide results | Select one or more verified Odisha villages. Use **State portals** for official links in other states. |
| Village has no verified code | Confirm the official candidate in the picker, or open **Browse official directory**. Same-name villages can have different tahasils and RI circles. |
| A parcel is uncoloured or the scan paused | Check the progress message. Some records take time to load and some have unavailable Plot Info. Wait for the source cooldown, then resume. |
| The atlas shows a village but no parcel overlay | Use the native sheet. A geographic overlay needs verified geographic coordinates for that parcel. |
| The RoR or Plot Info preview fails | Use the official link. An exact Plot Info JSON copy can be imported through the lookup screen where offered. |
| The portable demo opens without live results | Use a hosted site for live lookups. The portable app includes fictional records, copied geometry, and offline review tools. |

[Back to the README](../README.md) · [Data sources](DATA-SOURCES.md)

## Other state sources

In **Village maps**, select a state under **Other state sources**. Chhattisgarh,
Bihar, and Goa let you open a village map and highlight plot numbers from an official
record. In Uttar Pradesh, tap a parcel in the **Cadastral map** on Home or
in **Village maps**. The plot number, highlight and Plot Info appear together.
You can also type a plot number and choose **Find plot**. The coloured village
boundary on the overview map selects the village.

In Assam, choose district, circle and village, then load the official Dag list and select a Dag number to see available patta, area and land class. The cadastral geometry and owner fields have not been verified; use the official BhuNaksha and Dharitree links. Open the government records links for the holder search. Jharkhand and
Rajasthan provide official map and records links. In Goa, choose the official
district, taluka, village and sheet. In Maharashtra, choose the urban or rural category, district, taluka and village; the native vector map supports exact plot highlighting. The available information varies by parcel; if owner text is absent, the app displays the official area when present and directs you to Mahabhumi. If several parcels share a plot number,
click the intended parcel to open its exact details.

## State and village lookup

1. Choose **Odisha**, **Chhattisgarh**, **Bihar**, **Uttar Pradesh**,
   **Maharashtra**, **Goa** or **Assam**. Where the atlas has village
   outlines, select a boundary or use the village finder.
2. For Maharashtra, Goa or Assam, open **Cadastral map** or **Official Dag
   list** and expand **Official location**. Start with the category or district.
   In any integrated directory, **Find in the official directory** filters
   choices already loaded. Type at least two characters. For example, enter
   **अकोला** to find Akola after choosing a Maharashtra category.
3. Check the parent area and code before choosing a suggestion. If the
   spelling is uncertain or several villages share a name, the app asks
   which one you mean. Select the remaining levels to open the map or list.
4. Switch between **Home**, **Village maps**, **Plot records** and **Records
   of Rights**. Use **Active village** to switch between saved locations.
   Remove an unwanted location with its × button on Home or **Remove active
   village** where shown.

The app remembers up to 20 locations per browser and site when storage is
available. It rechecks codes when opening the directory. If a code has
disappeared, select the current entry. A selection on GitHub Pages stays
separate from ChatGPT Sites. External government pages may ask you to
select the location again. Assam provides Dag details without an in-app
parcel map. Other states may offer only links or reference boundaries.

In Odisha, choose a village once. A unique official match fills the Bhulekh
and cadastral directories and opens the map after the revenue circle is
verified. Plot records and Records of Rights reuse that selection. If several
codes match or the spelling is uncertain, choose the correct suggestion or
select the same village in the official directory. No second confirmation
is needed. Use the directory to complete any missing revenue circle.

Choose a state on Home or in the official lookup tabs. The atlas loads its
district layer. In Odisha, Chhattisgarh, Bihar, Jharkhand, Rajasthan, and Uttar
Pradesh, choose a district to open the available reference village outlines.
Use **India overview** or the state **districts** button above the map to move
back to a wider area. The current map location is shown beside these buttons.
Select a village on the map or through
**Find a village by name** and open **Village maps** to continue. Some official
cadastral directories use different spellings or administrative areas. Confirm
the location in the official dropdowns if the app cannot match it.

### Find villages across scripts

Type a village name in English, Odia, Hindi, or another supported script.
The finder suggests exact, transliterated, and close spellings within the
selected state. Compare the district and tehsil before choosing. When a
reference village and the cadastral directory have different labels, review
the suggested official choices before continuing.

### Search names on an Odisha sheet

Opening Village Maps loads the cadastral sheet with an empty name field.
Enter names or choose **Use names from Home** to copy your last search.
Choose **Search plot names** to check only the open sheet. **Clear names**
stops further parcel checks and removes name-based highlights. Selecting an
individual plot still opens its official Plot Info.
