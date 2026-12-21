# Dekho Video - source and build

The source that produces the single-file builds. Everything here is the
project as it stands. One unused asset (an old src/photos/preview.png)
is not included.

## What is here
- entry.tsx            mounts React, imports the styles, sets --dk-vh
- shim.tsx             small stand-in for the Files kit, used by the build
- src/                 screens, data, storage, legal text, styles
- fonts.mjs            turns fonts/*.woff2 into inlined @font-face CSS
- inline-pv8.mjs       build step 2: makes the preview page
- inline-root-v10.mjs  build step 2: makes the installable root page
- fonts/               the two font files the build actually uses
- package.json         pinned dependencies and the build scripts
- package-lock.json    the exact tree that built the live file
- tsconfig.json        the type check settings
- src/config.example.ts  empty placeholders, not imported by the build

## Build
1. npm ci
2. npm run build:preview    writes out/preview/index.html
3. npm run build:root       writes out/index.html

npm run build on its own writes dist/app.js and dist/app.css, which the
two inline scripts read. npm run typecheck runs the TypeScript check.

## Pinned on purpose
react 18.3.1, react-dom 18.3.1, esbuild 0.28.2, typescript 5.9.3.
Those are the versions that built the live file. Do not loosen them
without rebuilding and comparing the output.

## One deliberate detail
esbuild marks the bundle "use strict" because the source is ESM. The
shipped file has always run without that prefix, so both inline scripts
strip it, which keeps the output byte-identical to the live file. The
comment above that line in each script explains it.
