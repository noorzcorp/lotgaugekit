# Contributing

## A first contribution

Search [existing issues](https://github.com/noorzcorp/lotgaugekit/issues) first. If you use Safari, a phone or a screen reader, try the [April review](README.md#try-a-supplier-review-with-sample-data). If a step fails, report the view, device class, browser version and expected and observed results. Omit real records, screenshots containing personal details and browser backups. [Report security problems privately](SECURITY.md).

## Making a change

1. Fork the repository, clone your fork and create a branch from main. Discuss larger changes in an issue before coding.
2. For a calculation or import bug, add a failing example to test.js with an independently worked result. The shared logic is in core.js. View and storage behaviour live in app.js. Changes to cached files also need a new cache version in sw.js.
3. Run `node test.js` with Node 22 or newer. This needs no package install. For documentation changes, check links and reproduce any changed example.
4. Open a focused pull request against main. Include the reproduction, tests run and any untested environments. Leave local dependencies, exports and backups out of the diff.

## Browser checks

Use synthetic examples and follow the [conduct policy](CODE_OF_CONDUCT.md). For browser regression use a separate development environment with Playwright available to Node and Chromium installed. Set CHROMIUM to its executable if necessary. Run `node browser-test.js` for Chromium. Set UPDATE_SCREENSHOT=1 only when intentionally refreshing the sample screenshot. With Playwright Firefox and WebKit installed, run `ENGINE=firefox node browser-test.js` and `ENGINE=webkit node browser-test.js`. Each run starts a temporary loopback server and stops it before the offline checks. Check keyboard focus, narrow layouts and backup restore.

Maintainers reproduce reports, label impact and prioritise data loss, privacy and incorrect results. Review pull requests for test coverage, accessibility, offline updates, attribution and data compatibility. Require passing regression checks before merging. For releases bump the worker cache version, verify migration and recovery, update notes, scan metadata and assets, tag a reviewed commit and verify checksums and public downloads. Stop distribution on serious regressions and restore the last verified package with a fresh cache version.

## Practice data checks

Run `node guide/check.cjs` to verify the four downloadable files and the seven worked answers against core.js. For changes to the synthetic sample, compare the sample JSON export to guide/practice.json and regenerate the practice files together. Treat all other CSV and JSON files as private by default. Never commit real inspection records.

For a manual usability check, open the [guide](https://noorzcorp.github.io/lotgaugekit/guide/) without signing in. Try a supplier review with the keyboard, search for the lot and print the worked answers. Report the exercise number and first unclear step using only fictional data.
