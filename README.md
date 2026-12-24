# LotGaugeKit

Compare incoming lots across suppliers without sending inspection records to a server. A small manufacturer can check a delivery against its PPM target, find the most common defect categories and follow corrective actions through verification.

[Try the live demo](https://noorzcorp.github.io/lotgaugekit/) · [Download LotGaugeKit 1.0.0 and checksums](https://github.com/noorzcorp/lotgaugekit/releases/tag/v1.0.0) · MIT

Choose **Explore sample** to try synthetic data. Use a dedicated local installation for your own records. The hosted demo shares browser storage with other pages on the same origin.

![Synthetic incoming quality dashboard with monthly and supplier comparisons](dashboard.png)

## Start locally

Download LotGaugeKit-1.0.0.zip and SHA256SUMS. Compare the ZIP’s SHA-256 digest with the listed value before extracting it. On Windows use PowerShell’s Get-FileHash. Extract the package and open the lotgaugekit folder. In its directory run `python3 -m http.server 8734 --bind 127.0.0.1` with Python 3. Visit `http://127.0.0.1:8734/` in a modern browser. Use a dedicated directory and keep backups outside it. No account, build or external runtime library is required. After the first successful load and cache activation, reload offline at the same address. Keep the files for recovery.

## Updating from the preview

Export Backup JSON first. Keep the same browser profile, host and port. Replace the application files together, open the app online and close all tabs for the app. Reopen it and check for 1.0.0 in the footer. Version 1 records need no conversion. Check your totals before editing. See [recovery instructions](PRIVACY.md) if the old version persists.

## First inspection

1. Choose **Explore sample**. Expand a monthly bar for counts and limits. Select a supplier or date range, or exclude suppliers. Return to your data to discard sample edits.
2. Under **Records**, add a supplier with a whole-number PPM target. Add a lot with a unique reference for that supplier. For example, enter 10,000 incoming units and 12 rejected units.
3. Under **Overview**, set the overall target to 1,000 PPM. Expect 1,200 PPM and two excess rejects. Supplier rows use individual targets. Filters and the overall target are temporary. **Calculator** works independently.
4. Add monthly occurrence totals by category. **Pareto** ranks occurrences. Expand a row to see its share. **Scenarios** compares two hypothetical reductions without saving them.
5. Under **Actions**, record the issue and lot reference, role and due date. Use “Pending” while investigating. Record the evidence before selecting Verified. Keep completed entries for history. Editing replaces the current entry, with no revision log.

## Data and recovery

Use **Backup JSON** before editing, updating or changing browsers. Restore the version 1 JSON through Records on the destination, review the count and confirm replacement. Check totals afterwards. A damaged dataset blocks normal saves. Download raw data before restoring a known good backup. If storage is disabled, enable it for this origin or use a different browser.

CSV is for adding rows. Export a sample to get exact headers and type names. Use UTF-8, one line per record, unique alphanumeric or hyphen IDs and blank unrelated columns. Include referenced suppliers or use existing ones. Repeated IDs, supplier names, lot references per supplier, and repeated categories or issue titles per supplier/month are rejected. Correct the indicated row and retry. A full CSV import into an empty store can rebuild the records. Prefer JSON for backups. Text starting with spreadsheet formula markers or apostrophes receives a leading apostrophe in CSV. Import spreadsheet columns as text.

## Limits and maintenance

Data is local, unencrypted and subject to browser quotas and eviction. Use one tab and one device at a time. Files are limited to 25 MB, datasets to 5,000 rows and single-line fields to 160 characters. Large lists may be slow. Use whole unit counts up to one billion per entry. No multi-user sync or audit trail. Local offline workflow tested with Chromium, Firefox and WebKit through Playwright. Physical mobile devices, Safari and assistive technology usability remain unverified. See [validation scope](VALIDATION.md).

See [calculations](CALCULATIONS.md), [privacy and updates](PRIVACY.md), [contributing](CONTRIBUTING.md), [support](SUPPORT.md), [security](SECURITY.md) and [roadmap](ROADMAP.md).
