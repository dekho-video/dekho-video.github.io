// Copy this file to src/config.ts and fill it in.
// Nothing in the build imports this file; it exists so the three values
// have one documented home and a reviewer can see what is missing.

export const CONFIG = {
    // 1. Firebase web config, from Firebase console, Project settings.
    //    Used by src/data/firebase.ts when the app starts.
    //    These values are public by design and safe in the bundle. The
    //    security comes from Firestore rules, never from hiding these.
    firebase: {
        apiKey: '',
        authDomain: '',
        projectId: '',
        storageBucket: '',
        messagingSenderId: '',
        appId: '',
    },

    // 2. The small endpoint that holds the Mux token.
    //    Used by src/data/endpoint.ts for upload URLs, status and signed
    //    playback. It is the only place a secret lives.
    endpoint: '', // for example https://xxxx.supabase.co/functions/v1/mux

    // 3. The Mux playback domain.
    //    Used by src/App.tsx where the player is handed its source, and by
    //    src/videopage.tsx which decides between a plain file and HLS.
    muxPlaybackDomain: '', // for example stream.mux.com
};
