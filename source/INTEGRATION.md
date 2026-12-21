# Where the backend goes

Three places for Firebase, three for the endpoint, one seam in the
upload module. No screen layout or style changes anywhere.

## Firebase

1. New file: src/data/firebase.ts
   Function: initFirebase()
   Starts the Firebase app once and exports auth and the database.

2. Changed file: entry.tsx
   Function: the module body, before createRoot renders.
   Calls initFirebase() so auth exists before the first screen.

3. Changed file: src/compliance.tsx
   Function: SettingsScreen
   Adds one account row: sign in with Google, or the signed-in email.
   The signed-in user is then held in src/App.tsx and passed down.

## Endpoint

1. New file: src/data/endpoint.ts
   Functions: createUploadUrl(idToken), assetStatus(idToken, assetId),
   playbackToken(idToken, videoId)
   Every call carries the Firebase ID token; the endpoint verifies it.

2. Changed file: src/upload.tsx
   Function: startUpload()
   Asks for an upload URL before reading the file, then sends the file
   there instead of storing it locally.

3. Changed file: src/App.tsx
   Where the watch screen is built (the blobUrl field, near line 1354)
   and src/videopage.tsx, function Player
   Both stop using a local blob URL and use the URL the endpoint gives.

## The seam in uploads.ts

src/uploads.ts already separates storage from the screens:
putFile(id, blob), getFile(id), removeFile(id) for the bytes,
readRecords() and writeRecords(list) for the metadata.
Replace those five and the rest of the app keeps working. That is the
whole reason the swap is a module change and not a rewrite.
