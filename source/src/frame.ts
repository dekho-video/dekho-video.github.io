// Ask the Files viewer to present the app over the full viewport instead of
// inside the page column below the cover. The viewer talks to the embedded
// app over postMessage; it hands us its channel in every message it sends,
// and once we have that we can request the full-height presentation.
//
// The viewer renders the app in a frame that is taller than the screen (it
// adds room for its own chrome), so `100dvh` inside the frame is not the
// height of the screen. The app therefore sizes itself from the geometry the
// viewer sends in `modal-viewport`, and keeps asking for a fresh measurement
// until the value settles: the first one can be taken before the presentation
// has moved the app up under the viewer's bar, which leaves the app short and
// the bottom bar floating above dead space.

type ShellMessage = {
    source?: string;
    channel?: string;
    type?: string;
    value?: { height?: unknown } | null;
};

const root = document.documentElement;

function post(channel: string, type: string, value: unknown) {
    try {
        window.parent.postMessage({ source: 'instinct-file', channel, type, value }, '*');
    } catch (e) {
        /* not framed */
    }
}

export function requestFullBleed() {
    // The app owns the viewport even when nothing frames it (the hosted preview
    // loads it directly), so the shell is always sized from the live viewport
    // height rather than from 100dvh or the document.
    const live = () => {
        const vv = window.visualViewport;
        const height = Math.round((vv && vv.height) || window.innerHeight || 0);
        if (height > 0) root.style.setProperty('--dk-vh', height + 'px');
    };
    live();
    root.setAttribute('data-dk-fullbleed', '');
    window.addEventListener('resize', live);
    window.addEventListener('orientationchange', live);
    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', live);
        window.visualViewport.addEventListener('scroll', live);
    }

    if (window.parent === window) return;

    let channel: string | null = null;
    let measured = false;
    let best = 0;

    const sendHeight = () => {
        if (!channel || !best) return;
        post(channel, 'height', best);
    };

    const apply = (height: number) => {
        if (!(height > 0)) return;
        // Only a measurement from the viewer may override the live viewport.
        if (!measured) return;
        const frame = Math.round(window.innerHeight);
        // A measurement far short of the frame means it was taken before the
        // viewer moved the app up under its bar; the frame is the screen plus
        // that chrome, so fall back to the frame minus it.
        const value = Math.min(Math.round(height) < frame - 300 ? frame - 160 : Math.round(height), frame);
        // Follow the live viewport as it grows and shrinks (a phone's browser
        // bar appearing or hiding), but ignore a measurement far below what we
        // already have: that one was taken before the app moved into place.
        if (best > 0 && value < best - 150) return;
        if (value === best) return;
        best = value;
        root.style.setProperty('--dk-vh', value + 'px');
        // Tell the viewer how tall the app wants its frame. Left to itself the
        // viewer sizes the frame from the app's content, which makes the frame
        // taller than the phone screen and leaves the bottom bar off screen.
        sendHeight();
    };

    root.setAttribute('data-dk-fullbleed', '');

    const ask = () => {
        if (!channel) return;
        // `modal: true` asks the viewer for the whole viewport; sending it
        // again makes the viewer recompute and resend the geometry.
        post(channel, 'modal', true);
        sendHeight();
    };

    window.addEventListener('message', (event: MessageEvent) => {
        const data = event.data as ShellMessage;
        if (!data || typeof data !== 'object') return;
        if (data.source !== 'instinct-shell' || typeof data.channel !== 'string') return;
        channel = data.channel;
        root.setAttribute('data-dk-frame', 'linked');
        ask();
        const value = data.value;
        if (data.type === 'modal-viewport' && value && typeof value.height === 'number' && value.height > 0) {
            measured = true;
            apply(value.height);
        }
    });

    // Keep asking while the presentation settles; a stale early measurement is
    // the one thing that leaves dead space at the bottom of the screen.
    [300, 700, 1200, 2000, 3000, 4500, 6000, 8000].forEach((delay) => window.setTimeout(ask, delay));
    window.addEventListener('resize', () => {
        apply(Math.max(320, window.innerHeight - 160));
        window.setTimeout(ask, 60);
    });

    // Open a channel of our own as well: the viewer answers a handshake with
    // its channel, and without a channel we cannot ask for the geometry.
    try {
        post(crypto.randomUUID(), 'handshake', null);
    } catch (e) {
        /* ignore */
    }

    // Keep asking for the visible height for as long as the page lives. The
    // first measurement can be taken before the viewer has moved the app into
    // place, and a single missed message used to leave the shell at its
    // fallback height with the bottom bar floating in the middle of the screen.
    const poll = window.setInterval(() => {
        if (!channel) {
            try {
                post(crypto.randomUUID(), 'handshake', null);
            } catch (e) {
                /* ignore */
            }
            return;
        }
        ask();
    }, 1500);
    window.setTimeout(() => window.clearInterval(poll), 60000);
}
