# Source map

Every file in this package, its job in one line, and whether it is
already in the GitHub repository today. The repository holds built
output only, so almost everything here is new.

## Root

.gitignore              Keeps node_modules, dist, out, test scripts, built HTML out. NEW
README-BUILD.md         The build commands, using the npm scripts.             NEW
BUILD-FIXES.md          What changed in the build system, before and after.    NEW
INTEGRATION.md          Where Firebase and the endpoint attach.                 NEW
SOURCE-MAP.md           This file.                                              NEW
package.json            Pinned dependencies and the four npm scripts.           NEW
package-lock.json       The exact dependency tree that built the live file.     NEW
tsconfig.json           Type check settings, strict, with the kit path mapped.  NEW
entry.tsx               Mounts React, imports both style sheets, sets --dk-vh.  NEW
shim.tsx                Small stand-in for the Files kit used by the build.     NEW
fonts.mjs               Turns the two font files into inlined font CSS.         NEW
inline-pv8.mjs          Build step 2: makes the preview page.                   NEW
inline-root-v10.mjs     Build step 2: makes the installable root page.          NEW

## fonts/

figtree-latin.woff2     Latin font.                                  ALREADY IN REPO
noto-devanagari.woff2   Devanagari font.                             ALREADY IN REPO

## src/

App.tsx                 Screens, routes, feed data, and the wiring.             NEW
videopage.tsx           Watch page and the video player.                        NEW
compliance.tsx          Settings, legal screens, delete account, forms.         NEW
legal.ts                Privacy, terms and community text.                      NEW
i18n.ts                 English and Hindi strings.                            NEW
channel.tsx             Channel form and validation.                           NEW
channelpage.tsx         Channel page.                                          NEW
upload.tsx              Upload flow, progress and cancel.                      NEW
uploads.ts              File store and records. The seam for any backend.      NEW
analytics.tsx           Creator analytics screen.                               NEW
notifications.tsx       Notifications list.                                     NEW
frame.ts                Viewport and full-bleed helpers.                       NEW
wipe.ts                 Account delete: stored keys and stored files.          NEW
brand.ts                App name in both scripts, one place.                   NEW
sample-video.ts         The 12 second clip, as a data URI.                     NEW
style.css               App styles.                                            NEW
preview.css             Screen styles.                                         NEW
main.tsx                Unused starter entry, safe to delete.                  NEW
assets.d.ts             Tells TypeScript that CSS imports exist.               NEW
config.example.ts       Empty placeholders for the three config values.         NEW

## Already in the repo, not in this package

index.html              The installed build. Built from this source.
preview/index.html      The newest build. Built from this source.
manifest.json           PWA name, icons, standalone display.
sw.js                   Offline cache and install support.
icon-192.png            Home screen icon.
icon-512.png            Large icon.
maskable-512.png        Android adaptive icon.
