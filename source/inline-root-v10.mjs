// Root variant of the preview page: the same single file, plus the manifest link
// in the head and the service worker registration after load.
import fs from 'fs';
import { cssInline } from './fonts.mjs';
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
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="theme-color" content="#000000">
<meta name="background-color" content="#000000">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Dekho">
<meta name="application-name" content="Dekho">
<meta name="format-detection" content="telephone=no">
<link rel="manifest" href="manifest.json">
<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-192.png">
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
<title>Dekho</title>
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
<script>
// Installable app: register the service worker. Icons and fonts are cache-first,
// the page itself is network-first, so a new build always wins when online.
if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () { /* ignore */ });
  });
}
</script>
</body>
</html>
`;
fs.mkdirSync('out', { recursive: true });
fs.writeFileSync('out/index.html', html);
console.log('root variant bytes', Buffer.byteLength(html));
