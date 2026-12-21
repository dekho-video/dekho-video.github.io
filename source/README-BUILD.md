# Dekho Video - TypeScript source

The source that produces the single-file builds. Everything here is the
project as it stands; the only added file is this README. One unused
asset (an old src/photos/preview.png) was left out to keep the zip small.

## What is here
- entry.tsx            mounts React, imports the styles, sets --dk-vh
- shim.tsx             small stand-in for the Files kit, used by the build
- src/                 screens, data, storage, legal text, styles
- fonts.mjs            turns fonts/*.woff2 into inlined @font-face CSS
- inline-pv8.mjs       step 2: JS + CSS + fonts + clip -> preview HTML
- inline-root-v10.mjs  same, plus manifest and service worker, root build
- fonts/               the two font files the build actually uses

## What is not here
node_modules, dist/, the built HTML files, the browser test scripts.

## Build
1. npm i react react-dom esbuild
2. npx esbuild entry.tsx --bundle --minify --format=iife \
     --target=es2020 --jsx=automatic \
     --alias:@instinct/files=./shim.tsx --outfile=dist/app.js
3. node inline-pv8.mjs
4. node inline-root-v10.mjs

Step 2 writes dist/app.js and dist/app.css, which both inline scripts
read. Each script writes to an absolute /downloads/ path; change that to
./out/ on a normal machine.

There is no package.json in the original project, and none is added here.
