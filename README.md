# LotGaugeKit

[Statistical Quality Lab](https://noorzcorp.github.io/lotgaugekit/) · Explore four Anscombe datasets, paste anonymous observations, compare descriptive statistics and fit a straight line. [Control charts and advanced exercises](https://noorzcorp.github.io/lotgaugekit/control.html) are for coursework. [Original inspection workspace](https://noorzcorp.github.io/lotgaugekit/inspection.html) retains its browser storage.

[Classroom exercises in English and Bahasa Melayu](https://noorzcorp.github.io/lotgaugekit/education/) · Three fictional inspection cases, a printable workbook and an interactive PPM demonstration.

[English challenge](https://noorzcorp.github.io/lotgaugekit/practice.html) · [Latihan Bahasa Melayu](https://noorzcorp.github.io/lotgaugekit/practice-ms.html) · [Printable case and answer key](https://noorzcorp.github.io/lotgaugekit/cedar.html)

For a shift briefing, download the worksheet from either challenge. Open the saved HTML file offline. Print just the English or Malay page for participants. Expand the answer key before printing it for the facilitator. To report a confusing step, use only the language, step number and fictional values in the [public feedback form](https://github.com/noorzcorp/lotgaugekit/issues/new?template=practice.md). No personal or workplace details.

LotGaugeKit is an offline incoming inspection tool for manufacturing quality teams. Compare supplier quality in defective parts per million (PPM), use Pareto analysis to rank defect categories and track corrective actions. Inspection records stay in your browser.

[Try the live demo](https://noorzcorp.github.io/lotgaugekit/) · [Download LotGaugeKit 1.2.0 and checksums](https://github.com/noorzcorp/lotgaugekit/releases/tag/v1.2.0) · MIT

**[Practice a supplier review](https://noorzcorp.github.io/lotgaugekit/guide/)** with seven worked examples, a target calculator and [downloadable CSV and JSON files](https://noorzcorp.github.io/lotgaugekit/guide/#files). These optional materials are hosted separately from the 1.2.0 ZIP.

**[Take the five-minute receiving challenge](https://noorzcorp.github.io/lotgaugekit/practice.html)**. A packing slip says `00042`. The spreadsheet says `42`. Can both files give the same supplier PPM? No installation or upload needed. The exercise uses fictional data in memory and never opens your saved inspections.

**[Repeat it with real CSV files](https://noorzcorp.github.io/lotgaugekit/guide/#delivery)** on an empty installation. The challenge and name-free print preview are on main and the hosted site. The original 1.2.0 download predates them.

On main, select the supplier and months in **Overview**, then open **Preview a name-free inspection report**. Check the totals and choose **Print these totals**. The report omits supplier names, lot references and notes. Quantities and dates can still be sensitive. Check browser headers and the printer destination before printing.

Choose **Explore sample** to try synthetic data. Use a dedicated local installation for your own records. The hosted demo shares browser storage with other pages on the same origin.

![Synthetic incoming quality dashboard in 1.1.0 with quarterly and supplier comparisons](dashboard.png)

## Why this tool exists

NoorzCorp built LotGaugeKit from experience with manufacturing quality, supplier monitoring, defect analysis and software QA. A supplier with ten inspected units should not carry the same weight as one with ten thousand. A defect category can also occur several times on one rejected part. The toolkit keeps those distinctions visible when a team reviews supplier performance and decides what to investigate.

The software was developed with OpenAI Codex assistance. All example companies, lots and actions are synthetic. The examples illustrate decisions and do not claim deployment or measured savings at any organisation.

## Try a supplier review with sample data

Did April meet the target? Open the [inspection demo](https://noorzcorp.github.io/lotgaugekit/inspection.html), choose **Explore sample**, and set both **From** and **Through** to April 2026. Leave all suppliers selected and the overall target at 1,000 PPM.

| View | What to look for | What it means |
| --- | --- | --- |
| Overview | 39 rejected out of 37,500 incoming | 1,040 PPM. The target permits 37 whole rejects, so April is two over. The rounded 0.1% display can hide that difference. |
| Pareto | 10 scratches and 8 burrs out of 24 occurrences | These two categories account for 75% of logged occurrences. The occurrence log is separate from the count of rejected units. |
| Scenarios | Leave the first reduction at 25% | Avoiding nine rejects leaves 30, or 800 PPM. This is a projection. The April records stay unchanged. |
| Actions | Cedar, Scratch / Batch 4 | The record links tray wear to a replacement insert and a check of the next two lots. |

Choose **Return to my data** to discard sample changes. [Check the formulas](CALCULATIONS.md) or [report an unexpected result](https://github.com/noorzcorp/lotgaugekit/issues/new/choose) using only the sample.

## Compare periods and plan a reduction

1. In **Explore sample**, choose **Reset filters**. In **Overview**, select **Quarterly**. Q1 2026 has 174 rejects in 112,500 units (1,546.67 PPM). Q2 has 99 in 112,500 (880 PPM). The change is −666.67 PPM. Expand a period for its inputs. A dash means no adjacent prior period. Partial quarters show the number of recorded months.
2. Open **Exclude suppliers**. **Exclude all** clears the selection and checks every supplier. Uncheck just the suppliers you want to include. **Include all** restores the full group. The scope count shows the intersection with the single-supplier selector. **Reset filters** also clears dates and restores the 1,000 PPM target.
3. With all suppliers included, open **Annual plan**. The 2025 baseline is 540 rejects in 450,000 units, or 1,200 PPM. A 20% rate reduction gives 960 PPM. At 450,000 planned units that allows 432 rejects for 2026. The 273 recorded through June leave 159 for the remaining 225,000 planned units. Change the forecast to reflect your production plan.
4. The planner uses calendar years and the current supplier scope. It ignores month filters and the dashboard target. It starts with the latest year containing all twelve months, or the latest available year. A month containing one lot counts as recorded. Check completeness yourself. Incomplete years are never automatically annualised.
5. In **Scenarios**, compare two temporary reductions using sliders or whole percentages. These use the filtered lots at fixed volume. Plans and simulations reset when you change views and never modify actual records.

## When both suppliers improve but the combined rate rises

[Change the order split](https://noorzcorp.github.io/lotgaugekit/guide/mix.html) between two fictional pin suppliers. Compare actual rejects with a fixed-mix calculation, export the four lots and reproduce the monthly rates in a clean practice installation. No personal records are needed.

## Start locally

Download LotGaugeKit-1.2.0.zip and SHA256SUMS. Compare the ZIP’s SHA-256 digest with the listed value before extracting it. On Windows use PowerShell’s Get-FileHash. Extract the package and open the lotgaugekit folder. In its directory run `python3 -m http.server 8734 --bind 127.0.0.1` with Python 3. Visit `http://127.0.0.1:8734/` in a modern browser. Use a dedicated directory and keep backups outside it. No account, build or external runtime library is required. After the first successful load and cache activation, reload offline at the same address. Keep the files for recovery.

## Updating from 1.1.0 or earlier

Export Backup JSON first. Keep the same browser profile, host and port. Replace the application files together, open the app online and close all tabs for the app. Reopen it and check for 1.2.0 in the footer. Version 1 records need no conversion. Check your totals before editing. See [recovery instructions](PRIVACY.md) if the old version persists.

## First inspection

1. Choose **Explore sample**. Expand a monthly bar for counts and limits. Select a supplier or date range, or exclude suppliers. Return to your data to discard sample edits.
2. Under **Records**, add a supplier with a whole-number PPM target. Add a lot with a unique reference for that supplier. For example, enter 10,000 incoming units and 12 rejected units.
3. Under **Overview**, set the overall target to 1,000 PPM. Expect 1,200 PPM and two excess rejects. Supplier rows use individual targets. Filters and the overall target are temporary. **Calculator** works independently.
4. Add monthly occurrence totals by category. **Pareto** ranks occurrences. Expand a row to see its share. **Scenarios** compares two hypothetical reductions without saving them.
5. Under **Actions**, record the issue and lot reference, role and due date. Use “Pending” while investigating. Record the evidence before selecting Verified. Keep completed entries for history. Editing replaces the current entry, with no revision log.

## Find an inspection record

In **Explore sample**, open **Records** and search for **Pin-2025-05**. The matching lot and its corrective action share that reference. Search checks every field and record ID without regard to case. It only changes the list. Clear the search to browse 50 records per page. Editing or re-opening Records resets the list. JSON and CSV exports always include the entire current dataset, even during a search.

## Data and recovery

Use **Backup JSON** before editing, updating or changing browsers. Restore the version 1 JSON through Records on the destination, review the count and confirm replacement. Check totals afterwards. If another tab changes storage, reload and review the current dataset before exporting. A damaged dataset blocks normal saves and ordinary exports. Use **Recover raw data** when available and protect the downloaded file. Download raw data before restoring a known good backup. If storage is disabled, enable it for this origin or use a different browser.

CSV is for adding rows. Export a sample to get exact headers and type names. Use UTF-8, one line per record, unique alphanumeric or hyphen IDs and blank unrelated columns. Include referenced suppliers or use exact names from existing records. A lot-only CSV can reference a saved supplier. Invalid UTF-8, malformed lines, duplicate JSON keys and unexpected backup fields stop import before replacement. Review the confirmation count, especially for an empty JSON backup. Repeated IDs, supplier names, lot references per supplier, and repeated categories or issue titles per supplier/month are rejected. Correct the indicated row and retry. A full CSV import into an empty store can rebuild the records. Prefer JSON for backups. Text starting with spreadsheet formula markers or apostrophes receives a leading apostrophe in CSV. Import spreadsheet columns as text.

## Limits and maintenance

Data is local, unencrypted and subject to browser quotas and eviction. Use one tab and one device at a time. Files are limited to 25 MB, datasets to 5,000 rows and single-line fields to 160 characters. Large lists may be slow. Use whole unit counts up to one billion per entry. No multi-user sync or audit trail. Local offline workflow tested with Chromium, Firefox and WebKit through Playwright. Physical mobile devices, Safari and assistive technology usability remain unverified. See [validation scope](VALIDATION.md).

See [calculations](CALCULATIONS.md), [privacy and updates](PRIVACY.md), [contributing](CONTRIBUTING.md), [support](SUPPORT.md), [security](SECURITY.md) and [roadmap](ROADMAP.md).
