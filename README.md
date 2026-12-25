# ScriptSync

A browser-based script/audio synchronization player. The published entry point
is still the standalone **index.html**, including the original HTML, UI text,
stylesheet, and classic JavaScript. No server or framework migration is needed.

## Source layout

- `src/head.html`, `src/styles.css`, `src/app.html`, `src/tail.html`: page structure and styling.
- `src/js/01-state-and-controls.js`: state and DOM references, notifications.
- `src/js/02-time-and-script-parsing.js`: time conversion and text/SRT parsing.
- `src/js/03-script-rendering.js`: rows and timestamp-editing controls.
- `src/js/04-audio-playback.js`: source replacement, playback, and highlight synchronization.
- `src/js/05-file-input.js`: script and audio file input.
- `src/js/06-project-storage.js`: version 2 JSON import/export (unchanged schema).
- `src/js/07-mode-and-editing.js`: modes and editing tools.
- `src/js/08-demo.js`: built-in demo.
- `src/js/09-player-events.js`: audio events and keyboard shortcuts.

The build concatenates these explicit sections in execution order; it does not
introduce a dependency or change the standalone deployment. Make edits in
`src/` and regenerate before publishing. Keep generated `index.html` committed
alongside the matching sources.

```sh
node scripts/build.mjs
node scripts/build.mjs --check
```

## Regression test

The Python test exercises the actual HTML in Chromium. Install Python Playwright
and Chromium first if needed (`python -m playwright install chromium`), then:

```sh
python tests/regression.py
```

For offline testing, set `SCRIPTSYNC_TEST_ASSETS` to a directory containing
`tailwind.js` and `lucide.js` fetched from the same CDN URLs as the app; fonts
are replaced by the browser fallback for this test. A custom Chromium binary
can be specified using `PLAYWRIGHT_CHROMIUM_EXECUTABLE`. Options
`--fixture-in` and `--fixture-out` permit compatibility testing against
real exports from earlier versions. Tests generate synthetic silent audio only.

The first refactor retains the original JSON v2 keys, timing offset, controls,
layout, and CDN dependencies. Audio source replacement is shared across file
input, imported projects, and demos.
