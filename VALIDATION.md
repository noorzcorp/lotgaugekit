# LotGaugeKit 1.1.0 validation

Tests used synthetic records on Windows. The release targets modern desktop browsers in a secure context or on loopback. Keep an external JSON backup.

## Repeatable checks

Run `node test.js` for 18 groups covering calculations, precision, import validation, Pareto ranking, scenario projections, CSV escaping and backup recovery. The boundary test restores 5,000 records, checks the weighted result and rejects a 5,001st row.

Follow [the browser test instructions](CONTRIBUTING.md) for the workflow checks. Chromium (Chrome), Playwright Firefox and Playwright WebKit passed with the local server stopped after initial loading. Checks cover all seven views, filters after supplier renaming, keyboard opening and dismissal of the editor, editing, deletion cancellation, invalid imports and data round trips. The mobile layout check uses a 360 CSS pixel viewport.

The added tests cover calendar transitions, missing periods, weighted quarterly rates, annual budget boundaries, imports referencing saved suppliers and ambiguous JSON. Browser checks include bulk supplier filtering, scenario slider interaction, invalid UTF-8 and duplicate-key rejection without losing existing records. The browser timeout was raised from 2.5 to 10 seconds after a Firefox test timed out while editing the expanded sample.

## Additional release checks

- Chrome upgraded from 1.0.0 at the same origin. The prior cache was retired. Stored version 1 records were byte-identical after an offline reload and the expected weighted result remained 1,000 PPM.
- Chrome and Edge rendered a synthetic supplier and 4,999 lots. Both showed 4,999,000 incoming units, rendered 5,000 record cards and retained the data after reload. In this run the Records view took about 0.9 seconds in each browser. Timing depends on hardware and record size.
- In Chrome and Edge, axe-core 4.14.1 reported no violations in the selected WCAG 2.0 and 2.1 A and AA rules across seven sample views and the action editor at 320 pixels in light mode and 1,280 pixels in dark mode. No horizontal page overflow was detected. These automated checks do not establish accessibility conformance.

## Coverage limits

WebKit testing does not establish Safari compatibility. Physical mobile hardware and real screen reader workflows have not been tested. Storage quotas vary by browser. Long fields may exhaust storage before the row limit. Use one tab at a time and avoid sensitive data. No independent security audit has been performed.
