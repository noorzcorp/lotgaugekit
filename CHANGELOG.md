# Unreleased · main r4

- Try the Cedar receiving challenge without opening any stored inspection records. Launch it directly from the application or open practice.html in a current source copy.
- Preview and print a filtered inspection summary without names, references or free text. Review the figures for sensitivity before sharing.

# Unreleased · main r3

- CSV imports show how many records were added and how many are now stored. Previously, adding one row to four records reported five imported.
- Accept quoted CSV column names in the original order. Give specific instructions for tab or semicolon separators and header-only files.
- Practice receiving a second delivery with a zero-padded lot reference. Both practice files also work with the original 1.2.0 release.

# 1.2.0 · 2026-12-27

- Refresh the application files during worker installation so a browser with cached older assets can upgrade offline storage consistently.

- Find lots and related actions by reference, supplier, month or any other field. Records renders 50 cards per page. Backups still cover every page.
- Block normal JSON and CSV exports when saved data cannot be read or has changed elsewhere. Previously an empty or stale export could look like a current backup. Raw recovery remains available for unreadable records.
- Keep version 1 data, offline use and existing import rules. See [validation](VALIDATION.md) for upgrade and rollback results.

# 1.1.0 · 2026-12-24

- Compare weighted PPM by month or calendar quarter, see adjacent changes and expand rows for counts.
- Estimate next year's reject budget from a recorded baseline, planned volume and reduction target. Adjust two temporary scenarios with sliders.
- Include or exclude groups of suppliers and see the scope count. Explore a full synthetic baseline year plus six months of follow-up inspections.
- Fix lot-only CSV imports referencing existing suppliers. Reject invalid UTF-8, duplicate JSON keys and unexpected backup fields before replacing records.
- Keep the version 1 storage schema. Export a JSON backup before updating. See [validation](VALIDATION.md) for test coverage and limits.

# 1.0.0 · 2026-12-24

- Keep supplier selections and exclusions attached to the same record after a rename. This prevents a filtered dashboard from silently including other suppliers.
- Distinguish the two reduction controls for screen readers and announce scenario results. Strengthen field borders and keyboard focus indicators.
- Refresh the offline cache and retain version 1 data. Back up before updating.
- Add regression checks for supplier renames, keyboard navigation, CSV prefixes and the 5,000-record boundary.

# 0.1.0-preview.2 · prerelease

Invalid text month filters now show a validation error. The editor has an accessible name. Browser regression tests stop a temporary local server before reload and support three engines.

# Release notes · 0.1.0 local preview

First candidate for offline incoming inspection. Includes supplier and period comparisons, weighted calculations, Pareto, hypothetical reductions, action tracking and local data exchange. Corrected an invalid synthetic count during testing. Back up before updates. This candidate preceded the published preview.
