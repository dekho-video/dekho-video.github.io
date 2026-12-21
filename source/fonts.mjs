// Font stack for the app: Figtree (Latin) + Noto Sans Devanagari, both variable
// and both self-hosted from ./fonts so nothing is fetched from a CDN.
import fs from 'fs';
import path from 'path';

const LATIN_RANGE = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const DEV_RANGE = 'U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+20F0,U+25CC,U+A830-A839,U+A8E0-A8FF';

export const FILES = [
    { family: 'Figtree', file: 'figtree-latin.woff2', weight: '300 900', range: LATIN_RANGE },
    { family: 'Noto Sans Devanagari', file: 'noto-devanagari.woff2', weight: '100 900', range: DEV_RANGE },
];

const STACK = "'Figtree','Noto Sans Devanagari',-apple-system,BlinkMacSystemFont,'Roboto','Segoe UI',system-ui,'Helvetica Neue',Arial,sans-serif";

const TUNING = `
:root{--ds-font-text:${STACK};--ds-font-display:${STACK}}
.dk{font-kerning:normal;font-synthesis:none;text-rendering:optimizeLegibility;-webkit-font-smoothing:antialiased}
.dk-wordmark{letter-spacing:-.03em}
.dk-h2{letter-spacing:-.012em}
.dk-card-title{letter-spacing:-.006em}
:lang(hi) .dk, :lang(hi) .dk *{letter-spacing:normal}
/* Devanagari sits smaller and flatter than Latin at the same size, so the small
   labels get a little more size and the multi-line text a little more leading. */
:lang(hi) .dk-set-h{font-size:13px;font-weight:600}
:lang(hi) .dk-note{font-size:12px;line-height:1.65}
:lang(hi) .dk-card-title{line-height:1.45}
:lang(hi) .dk-h2{line-height:1.45}
:lang(hi) .dk-card-channel,:lang(hi) .dk-card-stats{line-height:1.45}
`;

function faces(urlFor) {
    return FILES.map((f) => `@font-face{font-family:'${f.family}';font-style:normal;font-weight:${f.weight};font-display:swap;src:url('${urlFor(f)}') format('woff2');unicode-range:${f.range}}`).join('\n');
}

export function cssInline(dir) {
    return faces((f) => `data:font/woff2;base64,${fs.readFileSync(path.join(dir, f.file)).toString('base64')}`) + TUNING;
}

export function cssLinked(dir) {
    return faces((f) => `./fonts/${f.file}`) + TUNING;
}

export function preloadTags(dir) {
    return FILES.map((f) => `<link rel="preload" href="fonts/${f.file}" as="font" type="font/woff2" crossorigin>`).join('\n');
}
