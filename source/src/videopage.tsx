import React, { useEffect, useRef, useState } from 'react';
import { t, type Lang } from './i18n';

export type PlayerVideo = {
    id: string;
    title: string;
    views: number;
    ageLabel: string;
    dateLabel: string;
    dur: string;
    desc: string;
    // Everything behind "…more": what the video covers, the timestamps and tags.
    full?: string;
    category: string;
    channel: string;
    g1: string;
    g2: string;
    ai?: boolean;
    thumb?: string;
    blobUrl?: string | null;
    isMine?: boolean;
};

export type PlayerChannel = {
    id: string; name: string; handle: string; initials: string; g1: string; g2: string;
    avatar?: string; subs: string; videoCount: number;
};

export type Comment = { id: string; text: string; at: number; likes: number; liked?: boolean; replies: Comment[] };

export type RelatedItem = { id: string; title: string; channelName: string; views: number; ageLabel: string; thumb?: string; g1: string; g2: string; dur: string };

function Icon({ name, size = 20 }: { name: string; size?: number }) {
    const c = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
    switch (name) {
        case 'back': return <svg {...c}><path d="M14.5 5.5L8 12l6.5 6.5" /></svg>;
        case 'play': return <svg {...c}><path d="M8 5.2v13.6L19 12z" fill="currentColor" stroke="none" /></svg>;
        case 'pause': return <svg {...c}><rect x="6.8" y="5" width="3.6" height="14" rx="1.3" fill="currentColor" /><rect x="13.6" y="5" width="3.6" height="14" rx="1.3" fill="currentColor" /></svg>;
        case 'volume': return <svg {...c}><path d="M4.6 9.6h3.2L12 6v12l-4.2-3.6H4.6z" /><path d="M15.4 9.4a3.6 3.6 0 0 1 0 5.2" /><path d="M17.8 7a7 7 0 0 1 0 10" /></svg>;
        case 'mute': return <svg {...c}><path d="M4.6 9.6h3.2L12 6v12l-4.2-3.6H4.6z" /><path d="M16 9.6l4 4.8M20 9.6l-4 4.8" /></svg>;
        case 'full': return <svg {...c}><path d="M4.6 9V4.6H9M19.4 9V4.6H15M4.6 15v4.4H9M19.4 15v4.4H15" /></svg>;
        case 'exitFull': return <svg {...c}><path d="M9 4.6V9H4.6M15 4.6V9h4.4M9 19.4V15H4.6M15 19.4V15h4.4" /></svg>;
        case 'comment': return <svg {...c}><path d="M4.6 6.4h14.8v9.2H12l-4.6 3.4v-3.4H4.6z" /></svg>;
        case 'share': return <svg {...c}><path d="M12 15.4V4.6" /><path d="M8 8.2L12 4.4l4 3.8" /><path d="M5.4 14.2v4a1.8 1.8 0 0 0 1.8 1.8h9.6a1.8 1.8 0 0 0 1.8-1.8v-4" /></svg>;
        case 'thumbUp': return <svg {...c}><path d="M7.2 10.4V20h9.6a2 2 0 0 0 2-1.7l.9-5.6a2 2 0 0 0-2-2.3h-4.1l.6-3.3A1.9 1.9 0 0 0 12.4 4.6L7.2 10.4Z" /><path d="M7.2 10.4H4.3V20h2.9" /></svg>;
        case 'thumbDown': return <svg {...c}><path d="M16.8 13.6V4H7.2a2 2 0 0 0-2 1.7l-.9 5.6a2 2 0 0 0 2 2.3h4.1l-.6 3.3a1.9 1.9 0 0 0 1.8 2.5l5.2-5.8Z" /><path d="M16.8 13.6h2.9V4h-2.9" /></svg>;
        case 'bookmark': return <svg {...c}><path d="M6.6 4.6h10.8v15.2L12 15.6l-5.4 4.2z" /></svg>;
        case 'check': return <svg {...c}><path d="M4.8 12.6l4.9 4.9L19.4 6.8" /></svg>;
        case 'speed': return <svg {...c}><circle cx="12" cy="12" r="8" /><path d="M12 12l3.4-2.6" /></svg>;
        default: return null;
    }
}

function fmtTime(sec: number): string {
    if (!isFinite(sec) || sec < 0) return '0:00';
    const s = Math.floor(sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    const p = (n: number) => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${p(m)}:${p(r)}` : `${m}:${p(r)}`;
}

function Player({ video, lang, poster, onEnded, onBack, onMore, autoplay, onAutoplay, onPrev, onNext, canPrev, canNext }: {
    video: PlayerVideo; lang: Lang; poster?: string; onEnded?: () => void;
    onBack: () => void; onMore?: () => void;
    autoplay: boolean; onAutoplay: () => void;
    onPrev: () => void; onNext: () => void; canPrev: boolean; canNext: boolean;
}) {
    const ref = useRef<HTMLVideoElement | null>(null);
    const boxRef = useRef<HTMLDivElement | null>(null);
    const [playing, setPlaying] = useState(false);
    const [time, setTime] = useState(0);
    const [dur, setDur] = useState(0);
    const [muted, setMuted] = useState(false);
    const [rate, setRate] = useState(1);
    const [ready, setReady] = useState(false);
    const [fs, setFs] = useState(false);
    const [fsFailed, setFsFailed] = useState(false);
    // The chrome is one set that fades as a whole, so a tap either shows all of
    // it or none of it.
    const [chrome, setChrome] = useState(true);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const hideTimer = useRef<number | null>(null);

    const hasFile = !!video.blobUrl;

    const clearHide = () => { if (hideTimer.current) { window.clearTimeout(hideTimer.current); hideTimer.current = null; } };
    // It goes away on its own only while the video is actually playing. A paused
    // video keeps its controls, so the centre play button cannot vanish mid-pause.
    const armHide = () => {
        clearHide();
        // Only a video that is actually running hides its controls. Paused, ended,
        // not started yet and seeking all keep them on screen.
        if (!(hasFile && playing)) return;
        hideTimer.current = window.setTimeout(() => { setChrome(false); setSettingsOpen(false); }, 3000);
    };
    useEffect(() => { if (chrome) armHide(); return clearHide; }, [chrome, playing, hasFile, video.id]);
    useEffect(() => { setChrome(true); setSettingsOpen(false); }, [video.id]);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const onTime = () => setTime(el.currentTime);
        const onMeta = () => { setDur(el.duration || 0); setReady(true); };
        const onEnd = () => { setPlaying(false); onEnded?.(); };
        el.addEventListener('timeupdate', onTime);
        el.addEventListener('loadedmetadata', onMeta);
        el.addEventListener('ended', onEnd);
        return () => {
            el.removeEventListener('timeupdate', onTime);
            el.removeEventListener('loadedmetadata', onMeta);
            el.removeEventListener('ended', onEnd);
        };
    }, [video.blobUrl]);

    const toggle = async () => {
        const el = ref.current;
        if (!el || !hasFile) return;
        try {
            if (el.paused) { await el.play(); setPlaying(true); } else { el.pause(); setPlaying(false); }
        } catch (e) { setPlaying(false); }
        armHide();
    };

    const seek = (v: number) => {
        const el = ref.current;
        if (!el) return;
        el.currentTime = v;
        setTime(v);
    };

    const toggleMute = () => {
        const el = ref.current;
        if (!el) return;
        el.muted = !el.muted;
        setMuted(el.muted);
    };

    const setSpeed = (r: number) => {
        const el = ref.current;
        if (el) el.playbackRate = r;
        setRate(r);
        setSettingsOpen(false);
    };

    // Fullscreen on a phone should end up landscape, the way YouTube does it.
    // The orientation lock is only allowed inside fullscreen and only in some
    // browsers, so it is best effort: if it is refused the player still fills
    // the screen and the video stays correctly rotated.
    const fullscreen = async () => {
        const box = boxRef.current;
        if (!box) return;
        try {
            if (document.fullscreenElement) {
                await document.exitFullscreen();
                return;
            }
            await box.requestFullscreen({ navigationUI: 'hide' });
            try {
                const orientation = screen.orientation as (ScreenOrientation & { lock?: (o: string) => Promise<void> }) | undefined;
                if (orientation?.lock) await orientation.lock('landscape');
            } catch (e) { /* refused: the video still fills the screen */ }
        } catch (e) {
            setFsFailed(true);
            setTimeout(() => setFsFailed(false), 2600);
        }
    };

    useEffect(() => {
        const onChange = () => {
            const on = document.fullscreenElement === boxRef.current;
            setFs(on);
            if (!on) {
                try { (screen.orientation as ScreenOrientation & { unlock?: () => void })?.unlock?.(); } catch (e) { /* ignore */ }
            }
        };
        document.addEventListener('fullscreenchange', onChange);
        return () => document.removeEventListener('fullscreenchange', onChange);
    }, []);

    // A tap on the picture shows the whole chrome, or hides it straight away when
    // it is already showing. Taps on a control belong to the control.
    const onStage = (e: React.MouseEvent<HTMLDivElement>) => {
        const t = e.target as HTMLElement;
        if (t.closest('button, input, .dk-watch-sheet')) { armHide(); return; }
        setSettingsOpen(false);
        setChrome((v) => !v);
    };

    return <div className={`dk-watch-stage${chrome ? ' is-chrome' : ''}`} ref={boxRef} onClick={onStage}>
        {hasFile
            ? <video
                ref={ref}
                className="dk-watch-video"
                src={video.blobUrl as string}
                poster={poster || undefined}
                playsInline
                preload="metadata"
            />
            : <div className="dk-player is-placeholder" style={{ background: `linear-gradient(135deg, ${video.g1} 0%, ${video.g2} 100%)` }}>
                {poster && <img className="dk-player-poster" src={poster} alt="" />}
                <span className="dk-player-note">{t(lang, 'This is a sample video. There is no file to play until you upload one.')}</span>
            </div>}

        <div className="dk-scrim-top" aria-hidden="true" />

        {/* The way out and the menu never leave the picture, even when the rest
            of the chrome has faded. */}
        <div className="dk-watch-top">
            <button type="button" className="dk-fab" onClick={onBack} aria-label={t(lang, 'Back')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5" /></svg>
            </button>
            <div className="dk-watch-top-right">
                {chrome && <>
                    <button type="button" className={`dk-fab dk-fab-sm${autoplay ? ' is-on' : ''}`} onClick={onAutoplay} aria-pressed={autoplay} aria-label={t(lang, 'Autoplay')}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.6 6.4h14.8v11.2H4.6z" /><path d="M10.4 9.4l4.2 2.6-4.2 2.6z" fill="currentColor" stroke="none" /></svg>
                    </button>
                    <button type="button" className={`dk-fab dk-fab-sm${settingsOpen ? ' is-on' : ''}`} onClick={() => setSettingsOpen((v) => !v)} aria-expanded={settingsOpen} aria-label={t(lang, 'Playback settings')}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.1" /><path d="M19.4 13.6a7.8 7.8 0 0 0 0-3.2l1.7-1.3-1.9-3.3-2 .8a7.7 7.7 0 0 0-2.8-1.6L14.1 3h-4.2l-.3 2a7.7 7.7 0 0 0-2.8 1.6l-2-.8L2.9 9.1l1.7 1.3a7.8 7.8 0 0 0 0 3.2l-1.7 1.3 1.9 3.3 2-.8a7.7 7.7 0 0 0 2.8 1.6l.3 2h4.2l.3-2a7.7 7.7 0 0 0 2.8-1.6l2 .8 1.9-3.3z" /></svg>
                    </button>
                </>}
                {onMore && <button type="button" className="dk-fab" onClick={onMore} aria-label={t(lang, 'More options')} aria-haspopup="menu">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5.2" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="12" cy="18.8" r="1.7" /></svg>
                </button>}
            </div>
        </div>

        {chrome && <>
            <div className="dk-scrim-bottom" aria-hidden="true" />
            <div className="dk-watch-center">
                <button type="button" className="dk-fab dk-fab-lg" onClick={onPrev} disabled={!canPrev} aria-label={t(lang, 'Previous video')}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.6 5.2v13.6L7.6 12z" /><rect x="4.2" y="5.2" width="2.2" height="13.6" rx="1.1" /></svg>
                </button>
                <button type="button" className="dk-fab dk-fab-xl" onClick={toggle} disabled={!hasFile} aria-label={playing ? t(lang, 'Pause') : t(lang, 'Play')} title={hasFile ? undefined : t(lang, 'No video file in this sample')}>
                    <Icon name={playing ? 'pause' : 'play'} size={26} />
                </button>
                <button type="button" className="dk-fab dk-fab-lg" onClick={onNext} disabled={!canNext} aria-label={t(lang, 'Next video')}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.4 5.2v13.6L16.4 12z" /><rect x="17.6" y="5.2" width="2.2" height="13.6" rx="1.1" /></svg>
                </button>
            </div>
            <div className="dk-watch-bottom">
                <span className="dk-watch-time">{fmtTime(time)}</span>
                <input
                    className="dk-seek"
                    type="range"
                    min={0}
                    max={Math.max(0.1, dur)}
                    step={0.1}
                    value={Math.min(time, dur || 0.1)}
                    disabled={!hasFile || !ready}
                    aria-label={t(lang, 'Seek')}
                    onChange={(e) => seek(Number(e.target.value))}
                />
                <span className="dk-watch-time">{fmtTime(dur)}</span>
                <button type="button" className="dk-fab dk-fab-sm" onClick={toggleMute} disabled={!hasFile} aria-label={muted ? t(lang, 'Unmute') : t(lang, 'Mute')}>
                    <Icon name={muted ? 'mute' : 'volume'} size={17} />
                </button>
                <button type="button" className="dk-fab dk-fab-sm" onClick={fullscreen} aria-label={fs ? t(lang, 'Exit fullscreen') : t(lang, 'Fullscreen')} aria-pressed={fs}>
                    <Icon name={fs ? 'exitFull' : 'full'} size={17} />
                </button>
            </div>
        </>}

        {settingsOpen && <div className="dk-watch-sheet" role="dialog" aria-label={t(lang, 'Playback settings')} onClick={(e) => e.stopPropagation()}>
            <p className="dk-watch-sheet-h">{t(lang, 'Speed')}</p>
            <div className="dk-speed-row">
                {[0.5, 1, 1.25, 1.5, 2].map((r) => <button key={r} type="button" className={`dk-speed-item${rate === r ? ' is-on' : ''}`} onClick={() => setSpeed(r)} disabled={!hasFile} aria-pressed={rate === r}>{r}×</button>)}
            </div>
            <p className="dk-watch-sheet-note">{t(lang, 'One quality for now.')}{hasFile ? '' : ` ${t(lang, 'Speed needs a video file.')}`}</p>
        </div>}

        {fsFailed && <p className="dk-player-warn" role="status">{t(lang, 'Fullscreen is blocked in this browser.')}</p>}
    </div>;
}

export function VideoScreen(props: {
    lang: Lang;
    video: PlayerVideo;
    channel: PlayerChannel;
    subscribed: boolean;
    onSubscribe: () => void;
    liked: boolean;
    likeCount: number;
    onLike: () => void;
    saved: boolean;
    onSave: () => void;
    onShare: () => void;
    canNativeShare: boolean;
    onNativeShare: () => void;
    onBack: () => void;
    onOpenChannel: () => void;
    comments: Comment[];
    commentSort: 'new' | 'top';
    onSort: (s: 'new' | 'top') => void;
    onComment: (text: string) => void;
    onReply: (id: string, text: string) => void;
    onLikeComment: (id: string) => void;
    related: RelatedItem[];
    onOpenRelated: (id: string) => void;
    autoplay: boolean;
    onAutoplay: (v: boolean) => void;
    onMore?: () => void;
    onPrev: () => void;
    onNext: () => void;
    canPrev: boolean;
    canNext: boolean;
    showSnack: (msg: string) => void;
}) {
    const { lang, video, channel } = props;
    const [descOpen, setDescOpen] = useState(false);
    const [draft, setDraft] = useState('');
    const [replyTo, setReplyTo] = useState<string | null>(null);
    const [replyDraft, setReplyDraft] = useState('');
    const commentsRef = useRef<HTMLDivElement | null>(null);
    const composerRef = useRef<HTMLTextAreaElement | null>(null);

    // The comment button on the action row jumps to the composer and puts the
    // cursor in it, so writing from there is one tap.
    const openComments = () => {
        // Focus first, inside the tap, so the keyboard opens; then bring the
        // composer into view. The second focus covers browsers that drop the
        // first one while the smooth scroll runs.
        composerRef.current?.focus();
        commentsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(() => composerRef.current?.focus(), 320);
    };

    const post = () => {
        const text = draft.trim();
        if (!text) return;
        props.onComment(text);
        setDraft('');
    };

    const postReply = (id: string) => {
        const text = replyDraft.trim();
        if (!text) return;
        props.onReply(id, text);
        setReplyDraft('');
        setReplyTo(null);
    };

    const share = () => {
        if (props.canNativeShare) props.onNativeShare();
        else props.onShare();
        props.showSnack(t(lang, 'Link copied'));
    };

    const total = props.comments.length;

    return <div className="dk-detail dk-watch">
        {/* The video is the top of this screen: edge to edge, no rounded corners,
            and every control floats on it. */}
        <Player
            video={video}
            lang={lang}
            poster={video.thumb}
            onEnded={() => { if (props.autoplay && props.related[0]) props.onOpenRelated(props.related[0].id); }}
            onBack={props.onBack}
            onMore={props.onMore}
            autoplay={props.autoplay}
            onAutoplay={() => props.onAutoplay(!props.autoplay)}
            onPrev={props.onPrev}
            onNext={props.onNext}
            canPrev={props.canPrev}
            canNext={props.canNext}
        />
        <div className="dk-watch-body">

        <h1 className="dk-h1">{video.title}</h1>
        <p className="dk-detail-meta">{video.views.toLocaleString('en-IN')} {t(lang, 'views')} · {video.dateLabel} · {video.category}</p>

        <div className="dk-actions">
            <button type="button" className={`dk-action${props.liked ? ' is-on' : ''}`} onClick={props.onLike} aria-pressed={props.liked} aria-label={t(lang, 'Like')}>
                <Icon name="thumbUp" size={15} /><span>{props.likeCount.toLocaleString('en-IN')}</span>
            </button>
            <button type="button" className="dk-action" onClick={share}>
                <Icon name="share" size={15} /><span className="dk-action-lbl">{t(lang, 'Share short')}</span>
            </button>
            <button type="button" className={`dk-action${props.saved ? ' is-on' : ''}`} onClick={props.onSave} aria-pressed={props.saved}>
                <Icon name="bookmark" size={15} /><span className="dk-action-lbl">{props.saved ? t(lang, 'Saved') : t(lang, 'Save short')}</span>
            </button>
            {/* The count sits on the button, the same way the Shorts rail shows
                it, so the two screens read the same. */}
            <button type="button" className="dk-action" onClick={openComments} aria-label={`${total} ${total === 1 ? t(lang, 'comment') : t(lang, 'comments')}`}>
                <Icon name="comment" size={15} /><span>{total.toLocaleString('en-IN')}</span>
            </button>
        </div>

        <div className="dk-chan-row">
            <button type="button" className="dk-chan-open" onClick={props.onOpenChannel}>
                <span className="dk-avatar" style={{ width: 40, height: 40, fontSize: 14, ...(channel.avatar
                    ? { backgroundImage: `url(${channel.avatar})`, backgroundSize: 'cover', backgroundPosition: 'center', color: 'transparent' }
                    : { backgroundImage: `linear-gradient(135deg, ${channel.g1}, ${channel.g2})`, color: '#fff' }) }} aria-hidden="true">{channel.avatar ? '' : channel.initials}</span>
                <span className="dk-chan-lines">
                    <span className="dk-chan-name">{channel.name}</span>
                    <span className="dk-chan-meta">{channel.subs} {t(lang, 'subscribers')} · {channel.videoCount} {t(lang, 'videos')}</span>
                </span>
            </button>
            <button type="button" className={`dk-pill${props.subscribed ? ' is-on' : ''}`} onClick={props.onSubscribe} aria-pressed={props.subscribed}>
                {props.subscribed ? <><Icon name="check" size={14} /><span>{t(lang, 'Subscribed')}</span></> : <span>{t(lang, 'Subscribe')}</span>}
            </button>
        </div>

        <div className={`dk-desc${descOpen ? ' is-open' : ''}`}>
            {/* The views line lives above the action row, so it is not repeated
                here: one fact, one place. */}
            {/* Two lines and then the way in: the lede ends on "…more", which
                opens the rest in place instead of jumping to another screen. */}
            <p className="dk-desc-lede">{video.desc || t(lang, 'No description added.')}
                {!descOpen && video.full && <button type="button" className="dk-desc-more" onClick={() => setDescOpen(true)} aria-expanded={false}>{t(lang, '…more')}</button>}
            </p>
            {video.ai && <p className="dk-ai-row"><span>{t(lang, 'How it was made')}</span><span>{t(lang, 'AI-generated')}</span></p>}
            {video.full && <div className={`dk-desc-body${descOpen ? ' is-open' : ''}`} aria-hidden={!descOpen}>
                <div className="dk-desc-inner">
                    {video.full.split('\n').filter((line) => line.trim()).map((line, i) => {
                        if (/^\d{1,2}:\d{2}/.test(line)) {
                            const [stamp, ...rest] = line.split(' ');
                            return <p className="dk-desc-stamp" key={i}><span className="dk-desc-time">{stamp}</span><span className="dk-desc-stamp-lbl">{rest.join(' ')}</span></p>;
                        }
                        if (line.trim().startsWith('#')) {
                            return <p className="dk-desc-tags" key={i}>{line.trim().split(/\s+/).map((tag) => <span className="dk-desc-tag" key={tag}>{tag}</span>)}</p>;
                        }
                        return <p className="dk-desc-para" key={i}>{line}</p>;
                    })}
                    <button type="button" className="dk-linkbtn dk-desc-less" onClick={() => setDescOpen(false)} aria-expanded={true}>{t(lang, 'Show less')}</button>
                </div>
            </div>}
        </div>

        <div className="dk-section-head" ref={commentsRef} id="dk-comments">
            <h2 className="dk-h2">{total} {total === 1 ? t(lang, 'comment') : t(lang, 'comments')}</h2>
            <div className="dk-sort" role="group" aria-label={t(lang, 'Sort comments')}>
                <button type="button" className={`dk-sort-btn${props.commentSort === 'new' ? ' is-on' : ''}`} aria-pressed={props.commentSort === 'new'} onClick={() => props.onSort('new')}>{t(lang, 'Newest')}</button>
                <button type="button" className={`dk-sort-btn${props.commentSort === 'top' ? ' is-on' : ''}`} aria-pressed={props.commentSort === 'top'} onClick={() => props.onSort('top')}>{t(lang, 'Top')}</button>
            </div>
        </div>

        <div className="dk-comment-add">
            <textarea ref={composerRef} className="dk-input dk-textarea" rows={2} value={draft} maxLength={800} placeholder={t(lang, 'Add a comment')} onChange={(e) => setDraft(e.target.value)} aria-label={t(lang, 'Add a comment')} />
            <div className="dk-comment-add-row">
                <button type="button" className="dk-btn-primary dk-btn-sm" onClick={post} disabled={!draft.trim()}>{t(lang, 'Post')}</button>
            </div>
        </div>

        {total === 0
            ? <p className="dk-empty-body">{t(lang, 'No comments yet. Be the first one.')}</p>
            : <div className="dk-comments">
                {props.comments.map((c) => <div className="dk-comment" key={c.id}>
                    <span className="dk-comment-avatar" aria-hidden="true">{(lang === 'hi' ? 'आ' : 'Y')}</span>
                    <div className="dk-comment-body">
                        <p className="dk-comment-meta">{new Date(c.at).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN')}</p>
                        <p className="dk-comment-text">{c.text}</p>
                        <div className="dk-comment-actions">
                            <button type="button" className={`dk-comment-like${c.liked ? ' is-on' : ''}`} onClick={() => props.onLikeComment(c.id)} aria-pressed={c.liked} aria-label={t(lang, 'Like comment')}>
                                <Icon name="thumbUp" size={14} /><span>{c.likes}</span>
                            </button>
                            <button type="button" className="dk-linkbtn" onClick={() => { setReplyTo(replyTo === c.id ? null : c.id); setReplyDraft(''); }}>{t(lang, 'Reply')}</button>
                        </div>
                        {replyTo === c.id && <div className="dk-comment-add">
                            <textarea className="dk-input dk-textarea" rows={2} value={replyDraft} maxLength={800} placeholder={t(lang, 'Add a reply')} onChange={(e) => setReplyDraft(e.target.value)} aria-label={t(lang, 'Add a reply')} />
                            <div className="dk-comment-add-row">
                                <button type="button" className="dk-btn-primary dk-btn-sm" onClick={() => postReply(c.id)} disabled={!replyDraft.trim()}>{t(lang, 'Reply')}</button>
                            </div>
                        </div>}
                        {c.replies.length > 0 && <div className="dk-replies">
                            {c.replies.map((r) => <div className="dk-comment is-reply" key={r.id}>
                                <span className="dk-comment-avatar" aria-hidden="true">{(lang === 'hi' ? 'आ' : 'Y')}</span>
                                <div className="dk-comment-body">
                                    <p className="dk-comment-meta">{new Date(r.at).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN')}</p>
                                    <p className="dk-comment-text">{r.text}</p>
                                </div>
                            </div>)}
                        </div>}
                    </div>
                </div>)}
            </div>}

        <div className="dk-section-head">
            <h2 className="dk-h2">{t(lang, 'Up next')}</h2>
            <label className="dk-toggle">
                <input type="checkbox" checked={props.autoplay} onChange={(e) => props.onAutoplay(e.target.checked)} />
                <span>{t(lang, 'Autoplay next')}</span>
            </label>
        </div>
        <div className="dk-next">
            {props.related.map((r) => <button type="button" className="dk-next-row" key={r.id} onClick={() => props.onOpenRelated(r.id)}>
                <span className="dk-next-thumb">{r.thumb
                    ? <span className="dk-next-thumb-art" style={{ backgroundImage: `url(${r.thumb})` }}><span className="dk-dur">{r.dur}</span></span>
                    : <span className="dk-next-thumb-art" style={{ background: `linear-gradient(135deg, ${r.g1}, ${r.g2})` }}><span className="dk-dur">{r.dur}</span></span>}</span>
                <span className="dk-next-lines">
                    <span className="dk-next-title">{r.title}</span>
                    <span className="dk-next-meta">{r.channelName} · {r.views.toLocaleString('en-IN')} {t(lang, 'views')} · {r.ageLabel}</span>
                </span>
            </button>)}
        </div>
        </div>
    </div>;
}
