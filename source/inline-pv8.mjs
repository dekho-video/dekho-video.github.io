import fs from 'fs';
import { cssInline } from './fonts.mjs';
// The page title reads the same constant the app renders, so renaming the app
// is still a one-file change.
const APP_NAME = /APP_NAME = '([^']+)'/.exec(fs.readFileSync('src/brand.ts', 'utf8'))[1];
const css = fs.readFileSync('dist/app.css', 'utf8');
// esbuild marks the bundle "use strict" because the source is ESM. The
// shipped file has always run without that prefix, so it is stripped here to
// keep the build byte-identical to the live file. Delete this line to adopt
// strict mode deliberately, which changes the output by 13 bytes.
const jsRaw = fs.readFileSync('dist/app.js', 'utf8');
const js = jsRaw.replace(/^"use strict";/, '');
const fonts = cssInline('fonts');
const html = `<!doctype html>
<html lang="en" data-dk="amoled" data-dk-fullbleed>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, minimum-scale=1, user-scalable=no, viewport-fit=cover, interactive-widget=resizes-content">
<script>
// Page zoom is off: the prototype is a fixed-width phone layout, so a pinch or
// a double tap must not scale it. Panning and scrolling keep working.
(function () {
  var stop = function (e) { e.preventDefault(); };
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (n) {
    document.addEventListener(n, stop, { passive: false });
  });
  var last = 0;
  document.addEventListener('touchend', function (e) {
    var now = Date.now();
    if (now - last <= 320) e.preventDefault();
    last = now;
  }, { passive: false });
  document.addEventListener('dblclick', stop, { passive: false });
  document.addEventListener('wheel', function (e) { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
})();
</script>
<meta name="theme-color" content="#000000">
<script>
// Paint with the saved theme and language already applied, so the first frame
// is not a black flash before the app mounts.
(function () {
  try {
    var t = localStorage.getItem('dekho.theme.v1');
    t = t ? JSON.parse(t) : 'amoled';
    if (t === 'white' || t === 'default' || t === 'amoled') {
      document.documentElement.setAttribute('data-dk', t);
      var m = document.querySelector('meta[name="theme-color"]');
      if (m) m.setAttribute('content', t === 'white' ? '#ffffff' : t === 'default' ? '#0f0f10' : '#000000');
    }
    var l = localStorage.getItem('dekho.lang.v2');
    l = l ? JSON.parse(l) : 'en';
    if (l === 'hi' || l === 'en') document.documentElement.lang = l;
  } catch (e) { /* storage blocked: defaults are fine */ }
})();
</script>
<title>${APP_NAME}</title>
<style>
${fonts}
</style>
<style>
${css}
</style>
</head>
<body>
<div id="root"></div>
<script>
${js}
</script>
</body>
</html>
`;
fs.mkdirSync('out/preview', { recursive: true });
fs.writeFileSync('out/preview/index.html', html);
console.log('preview7 bytes', Buffer.byteLength(html), '| fonts css', Buffer.byteLength(fonts));
