import React, { useMemo, useState } from 'react';
import { t, type Lang } from './i18n';
import { t, type Lang } from './i18n';

export type VideoLite = {
    id: string;
    title: string;
    dur: string;
    views: number;
    g1: string;
    g2: string;
};

const RANGES = [
    { id: '7', label: '7 days', days: 7, factor: 0.14 },
    { id: '28', label: '28 days', days: 28, factor: 0.44 },
    { id: '90', label: '90 days', days: 90, factor: 1 },
];

function durMinutes(dur: string) {
    const parts = dur.split(':').map(Number);
    if (parts.length === 3) return parts[0] * 60 + parts[1] + parts[2] / 60;
    return (parts[0] || 0) + (parts[1] || 0) / 60;
}

const exact = (n: number) => Math.round(n).toLocaleString('en-IN');
const compact = (n: number) => (n >= 10000000 ? `${(n / 10000000).toFixed(1).replace('.0', '')}Cr` : n >= 100000 ? `${(n / 100000).toFixed(1).replace('.0', '')}L` : n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')}K` : String(Math.round(n)));

export function AnalyticsScreen({ videos, onBack, onOpenVideo, lang, dislikeTotal = 0 }: {
    videos: VideoLite[];
    onBack: () => void;
    onOpenVideo: (id: string) => void;
    lang: Lang;
    dislikeTotal?: number;
}) {
    const [rangeId, setRangeId] = useState('28');
    const range = RANGES.find((r) => r.id === rangeId) ?? RANGES[1];

    const data = useMemo(() => {
        const base = videos.reduce((sum, v) => sum + v.views, 0);
        const totalViews = Math.round(base * range.factor);
        const watchMinutes = videos.reduce((sum, v) => sum + v.views * range.factor * durMinutes(v.dur) * 0.42, 0);
        const watchHours = Math.round(watchMinutes / 60);
        const subscribers = Math.round(totalViews * 0.0042);
        const likes = Math.round(totalViews * 0.031);
        const avgView = Math.round((watchMinutes / Math.max(1, totalViews)) * 60);

        // Buckets: 7 din -> daily, 28 din -> 2-day, 90 din -> weekly.
        const buckets = range.days === 7 ? 7 : range.days === 28 ? 14 : 13;
        const weights: number[] = [];
        for (let i = 0; i < buckets; i += 1) {
            const wave = 0.62 + 0.38 * Math.sin((i + 1) * 1.7) + 0.18 * Math.cos((i + 1) * 0.9);
            const weekend = range.days === 7 && (i === 5 || i === 6) ? 0.22 : 0;
            weights.push(Math.max(0.22, wave + weekend));
        }
        const weightSum = weights.reduce((a, b) => a + b, 0);
        const series = weights.map((w) => Math.round((w / weightSum) * totalViews));

        const top = [...videos]
            .map((v) => ({
                ...v,
                rViews: Math.round(v.views * range.factor),
                rHours: Math.round((v.views * range.factor * durMinutes(v.dur) * 0.42) / 60),
                trend: Math.round(((v.views % 37) / 37) * 120 - 30),
            }))
            .sort((a, b) => b.rViews - a.rViews)
            .slice(0, 5);

        // Deltas move with the range so the screen never contradicts itself.
        const bump = range.days === 7 ? 1 : range.days === 28 ? 1.5 : 2.4;
        const delta = { views: +(8.4 * bump).toFixed(1), watch: +(5.2 * bump).toFixed(1), subs: +(2.9 * bump).toFixed(1), likes: +(-1.3 * bump).toFixed(1) };
        return { totalViews, watchHours, subscribers, likes, avgView, series, top, delta };
    }, [videos, range]);

    const peak = Math.max(...data.series, 1);

    return <div className="dk-an">
        <div className="dk-edit-top">
            <button type="button" className="dk-edit-back" onClick={onBack} aria-label={t(lang, 'Back')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 5.5L8 12l6.5 6.5" /></svg>
            </button>
            <span className="dk-edit-title">{t(lang, 'Analytics')}</span>
            <span className="dk-edit-spacer" />
        </div>

        <div className="dk-an-body">
            <div className="dk-range" role="tablist" aria-label="Time range">
                {RANGES.map((r) => <button key={r.id} type="button" role="tab" aria-selected={r.id === rangeId}
                    className={`dk-range-btn${r.id === rangeId ? ' is-on' : ''}`} onClick={() => setRangeId(r.id)}>{t(lang, r.label)}</button>)}
            </div>

            <p className="dk-an-sub">{lang === 'hi' ? `पिछले ${range.days} दिन · आपके चैनल का डेटा` : `Last ${range.days} days · your channel data`}</p>

            <div className="dk-an-cards">
                <div className="dk-an-card">
                    <span className="dk-an-label">{t(lang, 'Views')}</span>
                    <span className="dk-an-value">{compact(data.totalViews)}</span>
                    <span className={`dk-an-delta ${data.delta.views >= 0 ? 'is-up' : 'is-down'}`}>{data.delta.views >= 0 ? '+' : '−'}{Math.abs(data.delta.views)}% {lang === 'hi' ? `पिछले ${range.days} दिन से` : `in the last ${range.days} days`}</span>
                </div>
                <div className="dk-an-card">
                    <span className="dk-an-label">{t(lang, 'Watch time')}</span>
                    <span className="dk-an-value">{compact(data.watchHours)}<span className="dk-an-unit"> {t(lang, 'hours')}</span></span>
                    <span className={`dk-an-delta ${data.delta.watch >= 0 ? 'is-up' : 'is-down'}`}>{data.delta.watch >= 0 ? '+' : '−'}{Math.abs(data.delta.watch)}% in the last {range.days} days</span>
                </div>
                <div className="dk-an-card">
                    <span className="dk-an-label">{t(lang, 'New subscribers')}</span>
                    <span className="dk-an-value">+{compact(data.subscribers)}</span>
                    <span className={`dk-an-delta ${data.delta.subs >= 0 ? 'is-up' : 'is-down'}`}>{data.delta.subs >= 0 ? '+' : '−'}{Math.abs(data.delta.subs)}% in the last {range.days} days</span>
                </div>
                <div className="dk-an-card">
                    <span className="dk-an-label">{t(lang, 'Likes')}</span>
                    <span className="dk-an-value">{compact(data.likes)}</span>
                    <span className={`dk-an-delta ${data.delta.likes >= 0 ? 'is-up' : 'is-down'}`}>{data.delta.likes >= 0 ? '+' : '−'}{Math.abs(data.delta.likes)}% in the last {range.days} days</span>
                </div>
                <div className="dk-an-card">
                    <span className="dk-an-label">{t(lang, 'Dislikes')}</span>
                    <span className="dk-an-value">{compact(dislikeTotal)}</span>
                    <span className="dk-an-note">{t(lang, 'Only you can see this')}</span>
                </div>
            </div>

            <div className="dk-an-block">
                <div className="dk-an-block-head">
                    <h2 className="dk-h2">{t(lang, 'Views')}</h2>
                    <span className="dk-an-block-meta">{lang === 'hi' ? 'औसत व्यू' : 'Average view'} {Math.floor(data.avgView / 60)}:{String(data.avgView % 60).padStart(2, '0')}</span>
                </div>
                <div className="dk-chart" role="img" aria-label={`Views chart, total ${data.totalViews}`}>
                    {data.series.map((v, i) => <span key={i} className="dk-bar" style={{ height: `${Math.max(6, Math.round((v / peak) * 100))}%` }} title={exact(v)} />)}
                </div>
                <div className="dk-chart-axis">
                    <span>{lang === 'hi' ? (range.days === 7 ? '7 दिन पहले' : range.days === 28 ? '28 दिन पहले' : '90 दिन पहले') : (range.days === 7 ? '7 days ago' : range.days === 28 ? '28 days ago' : '90 days ago')}</span>
                    <span>{lang === 'hi' ? 'आज' : 'Today'}</span>
                </div>
            </div>

            <div className="dk-an-block">
                <div className="dk-an-block-head">
                    <h2 className="dk-h2">{t(lang, 'Top videos')}</h2>
                    <span className="dk-an-block-meta">{t(lang, 'Views · watch time')}</span>
                </div>
                <div className="dk-an-list">
                    {data.top.map((v, i) => <button key={v.id} type="button" className="dk-an-row" onClick={() => onOpenVideo(v.id)}>
                        <span className="dk-an-rank">{i + 1}</span>
                        <span className="dk-an-thumb" style={{ background: `linear-gradient(135deg, ${v.g1}, ${v.g2})` }} />
                        <span className="dk-an-row-main">
                            <span className="dk-an-row-title">{v.title}</span>
                            <span className="dk-an-row-meta">{compact(v.rViews)} {t(lang, 'views')} · {compact(v.rHours)} {t(lang, 'hours')}</span>
                            <span className="dk-an-reactions">
                                <span>{t(lang, 'Likes')} <b>{compact(Math.round(v.rViews / 10))}</b></span>
                                <span>{t(lang, 'Dislikes')} <b>{compact(Math.round(v.rViews / 22))}</b></span>
                            </span>
                        </span>
                        <span className={`dk-an-trend${v.trend >= 0 ? ' is-up' : ' is-down'}`}>{v.trend >= 0 ? '+' : '−'}{Math.abs(v.trend)}%</span>
                    </button>)}
                </div>
                <p className="dk-note">{t(lang, 'Tap any video to open its page.')}</p>
            </div>

            <div className="dk-an-block">
                <div className="dk-an-block-head">
                    <h2 className="dk-h2">{t(lang, 'Subscribers')}</h2>
                    <span className="dk-an-block-meta">{compact(data.subscribers)} {t(lang, 'new')}</span>
                </div>
                <div className="dk-an-rows">
                    <div className="dk-an-line"><span>{lang === 'hi' ? 'सब्सक्राइब किया' : 'Subscribed'}</span><b>+{exact(data.subscribers)}</b></div>
                    <div className="dk-an-line"><span>{lang === 'hi' ? 'सब्सक्राइब हटाया' : 'Unsubscribed'}</span><b>−{exact(Math.round(data.subscribers * 0.28))}</b></div>
                    <div className="dk-an-line is-total"><span>{lang === 'hi' ? 'नेट' : 'Net'}</span><b>+{exact(data.subscribers - Math.round(data.subscribers * 0.28))}</b></div>
                </div>
            </div>
        </div>
    </div>;
}
