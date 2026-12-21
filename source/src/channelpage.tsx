import React, { useState } from 'react';
import { t, type Lang } from './i18n';

export type ChannelHeader = {
    id: string; name: string; handle: string; initials: string; g1: string; g2: string;
    avatar?: string; banner?: string; subs: string; videoCount: number; description: string; joined: string; totalViews: number;
};

export type ChannelVideo = { id: string; title: string; views: number; ageLabel: string; dur: string; thumb?: string; g1: string; g2: string };
export type ChannelShort = { id: string; title: string; g1: string; g2: string; ai?: boolean };

export type ChannelPost = { id: string; text: string; at: number };

type Tab = 'home' | 'videos' | 'shorts' | 'community' | 'about';

export function ChannelPage({ lang, channel, subscribed, onSubscribe, onShare, onEdit, onBack, videos, shorts, onOpenVideo, onOpenShort, showSnack, isMine, posts, onPost, onDeletePost }: {
    lang: Lang;
    channel: ChannelHeader;
    subscribed: boolean;
    onSubscribe: () => void;
    onShare: () => void;
    onEdit: () => void;
    onBack: () => void;
    videos: ChannelVideo[];
    shorts: ChannelShort[];
    onOpenVideo: (id: string) => void;
    onOpenShort: (id: string) => void;
    showSnack: (msg: string) => void;
    isMine: boolean;
    posts: ChannelPost[];
    onPost: (text: string) => void;
    onDeletePost: (id: string) => void;
}) {
    const [tab, setTab] = useState<Tab>('home');
    const [draft, setDraft] = useState('');

    const publish = () => {
        const text = draft.trim();
        if (!text) return;
        onPost(text);
        setDraft('');
    };

    const stamp = (at: number) => new Date(at).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' });

    const share = () => { onShare(); showSnack(t(lang, 'Link copied')); };

    const card = (v: ChannelVideo) => <article className="dk-card" key={v.id}>
        <button type="button" className="dk-card-thumb" onClick={() => onOpenVideo(v.id)} aria-label={`${t(lang, 'Play')} ${v.title}`}>
            <span className="dk-thumb">
                {v.thumb
                    ? <span className="dk-thumb-art" style={{ backgroundImage: `url(${v.thumb})` }} />
                    : <span className="dk-thumb-art" style={{ background: `linear-gradient(135deg, ${v.g1} 0%, ${v.g2} 100%)` }} />}
                <span className="dk-dur">{v.dur}</span>
            </span>
        </button>
        <div className="dk-card-body">
            <button type="button" className="dk-card-title" onClick={() => onOpenVideo(v.id)}>{v.title}</button>
            <div className="dk-card-meta">
                <div className="dk-card-lines">
                    <span className="dk-card-stats">{v.views.toLocaleString('en-IN')} {t(lang, 'views')} · {v.ageLabel}</span>
                </div>
            </div>
        </div>
    </article>;

    const empty = (title: string, body: string) => <div className="dk-empty">
        <span className="dk-empty-icon" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3.4" y="6.4" width="17.2" height="11.2" rx="2.4" /><path d="M10.4 10.2l4 2.4-4 2.4z" fill="currentColor" stroke="none" /></svg></span>
        <p className="dk-empty-title">{title}</p>
        <p className="dk-empty-body">{body}</p>
    </div>;

    const featured = videos[0];

    return <div className="dk-channel-page">
        <div className="dk-edit-top">
            <button type="button" className="dk-edit-back" onClick={onBack} aria-label={t(lang, 'Back')}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 5.5L8 12l6.5 6.5" /></svg></button>
            <span className="dk-edit-title">{channel.name}</span>
            {isMine
                ? <button type="button" className="dk-edit-back" onClick={onEdit} aria-label={t(lang, 'Channel settings')}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3.1" /><path d="M19.4 14.4a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.56-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9.6a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9.6a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1.77Z" /></svg>
                </button>
                : <span className="dk-edit-spacer" />}
        </div>
        <div className="dk-channel-scroll">
            <div className="dk-banner" style={channel.banner
                ? (channel.banner.startsWith('linear-gradient')
                    ? { background: channel.banner }
                    : { backgroundImage: `url(${channel.banner})`, backgroundSize: 'cover', backgroundPosition: 'center' })
                : { background: `linear-gradient(120deg, ${channel.g1}, ${channel.g2})` }} />

            <div className="dk-channel-head">
                <span className="dk-channel-avatar" style={channel.avatar
                    ? { backgroundImage: `url(${channel.avatar})`, backgroundSize: 'cover', backgroundPosition: 'center', color: 'transparent' }
                    : { backgroundImage: `linear-gradient(135deg, ${channel.g1}, ${channel.g2})`, color: '#fff' }} aria-hidden="true">{channel.avatar ? '' : channel.initials}</span>
                <div className="dk-channel-id">
                    <h1 className="dk-channel-name">{channel.name}</h1>
                    <p className="dk-channel-meta">{channel.handle}</p>
                </div>
            </div>

            <div className="dk-cr-stats">
                <div className="dk-cr-stat"><b>{videos.length}</b><span>{videos.length === 1 ? t(lang, 'Video count') : t(lang, 'Videos')}</span></div>
                <div className="dk-cr-stat"><b>{posts.length}</b><span>{posts.length === 1 ? t(lang, 'Post count') : t(lang, 'Posts')}</span></div>
                <div className="dk-cr-stat"><b>{channel.subs}</b><span>{t(lang, 'Subscribers')}</span></div>
            </div>

            <div className="dk-channel-actions">
                {isMine
                    ? <button type="button" className="dk-btn-primary dk-btn-sm" onClick={onEdit}>{t(lang, 'Edit profile')}</button>
                    : <>
                        <button type="button" className={`dk-pill${subscribed ? ' is-on' : ''}`} onClick={onSubscribe} aria-pressed={subscribed}>
                            {subscribed ? <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.8 12.6l4.9 4.9L19.4 6.8" /></svg><span>{t(lang, 'Subscribed')}</span></> : <span>{t(lang, 'Subscribe')}</span>}
                        </button>
                        <button type="button" className="dk-btn-ghost dk-btn-sm" onClick={share}>{t(lang, 'Share')}</button>
                    </>}
            </div>

            <div className="dk-tabs" role="tablist" aria-label={t(lang, 'Channel sections')}>
                {([['home', 'Home'], ['videos', 'Videos'], ['shorts', 'Shorts'], ['community', 'Community'], ['about', 'About']] as const).map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={tab === id} className={`dk-tab${tab === id ? ' is-on' : ''}`} onClick={() => setTab(id)}>{t(lang, label)}</button>)}
            </div>

            {tab === 'home' && <>
                {videos.length === 0
                    ? empty(t(lang, 'No videos yet'), isMine ? t(lang, 'Upload your first video and it shows up here.') : t(lang, 'This channel has not posted a video yet.'))
                    : <>
                        {featured && <section className="dk-featured">
                            <button type="button" className="dk-featured-thumb" onClick={() => onOpenVideo(featured.id)} aria-label={`${t(lang, 'Play')} ${featured.title}`}>
                                {featured.thumb
                                    ? <span className="dk-thumb-art" style={{ backgroundImage: `url(${featured.thumb})` }} />
                                    : <span className="dk-thumb-art" style={{ background: `linear-gradient(135deg, ${featured.g1}, ${featured.g2})` }} />}
                                <span className="dk-dur">{featured.dur}</span>
                            </button>
                            <p className="dk-featured-tag">{t(lang, 'Featured')}</p>
                            <button type="button" className="dk-featured-title" onClick={() => onOpenVideo(featured.id)}>{featured.title}</button>
                            <p className="dk-card-stats">{featured.views.toLocaleString('en-IN')} {t(lang, 'views')} · {featured.ageLabel}</p>
                        </section>}
                        {videos.length > 1 && <>
                            <h2 className="dk-h2">{t(lang, 'Latest videos')}</h2>
                            <div className="dk-grid">{videos.slice(1).map(card)}</div>
                        </>}
                    </>}
            </>}

            {tab === 'videos' && (videos.length === 0
                ? empty(t(lang, 'No videos yet'), isMine ? t(lang, 'Upload your first video and it shows up here.') : t(lang, 'This channel has not posted a video yet.'))
                : <div className="dk-grid">{videos.map(card)}</div>)}

            {tab === 'shorts' && (shorts.length === 0
                ? empty(t(lang, 'No shorts yet'), t(lang, 'Shorts from this channel will show up here.'))
                : <div className="dk-shelf-row">{shorts.map((s) => <button key={s.id} type="button" className="dk-short-card" onClick={() => onOpenShort(s.id)} style={{ background: `linear-gradient(160deg, ${s.g1}, ${s.g2})` }}>
                    {s.ai && <span className="dk-ai-badge is-short" aria-label={t(lang, 'AI-generated video')}>AI</span>}
                    <span className="dk-short-card-title">{s.title}</span>
                </button>)}</div>)}

            {tab === 'community' && <>
                {isMine && <div className="dk-cr-composer">
                    <textarea className="dk-textarea" rows={2} maxLength={600} value={draft} placeholder={t(lang, 'Share something with your community')} onChange={(e) => setDraft(e.target.value)} />
                    <button type="button" className="dk-btn-primary dk-btn-sm dk-cr-publish" onClick={publish} disabled={!draft.trim()}>{t(lang, 'Publish post')}</button>
                </div>}
                {posts.length === 0
                    ? empty(t(lang, 'No posts yet'), isMine ? t(lang, 'Your posts show up here.') : t(lang, 'This channel has not posted anything yet.'))
                    : <div className="dk-posts">{posts.map((p) => <article className="dk-post" key={p.id}>
                        <div className="dk-post-head">
                            <span className="dk-post-avatar" style={channel.avatar ? { backgroundImage: `url(${channel.avatar})`, backgroundSize: 'cover' } : { background: `linear-gradient(135deg, ${channel.g1}, ${channel.g2})` }} aria-hidden="true">{channel.avatar ? '' : channel.initials}</span>
                            <span className="dk-post-name">{channel.name}</span>
                            <span className="dk-post-time">{stamp(p.at)}</span>
                            {isMine && <button type="button" className="dk-post-del" onClick={() => onDeletePost(p.id)}>{t(lang, 'Delete')}</button>}
                        </div>
                        <p className="dk-post-text">{p.text}</p>
                    </article>)}</div>}
            </>}

            {tab === 'about' && <div className="dk-about">
                <p className="dk-field-label">{t(lang, 'Description')}</p>
                <p className="dk-about-text">{channel.description || t(lang, 'No description added.')}</p>
                <p className="dk-field-label">{t(lang, 'Details')}</p>
                <ul className="dk-about-list">
                    <li><span>{t(lang, 'Joined')}</span><b>{channel.joined}</b></li>
                    <li><span>{t(lang, 'Total views')}</span><b>{channel.totalViews.toLocaleString('en-IN')}</b></li>
                    <li><span>{t(lang, 'Videos')}</span><b>{channel.videoCount}</b></li>
                    <li><span>{t(lang, 'Subscribers')}</span><b>{channel.subs}</b></li>
                </ul>
            </div>}
        </div>
    </div>;
}
