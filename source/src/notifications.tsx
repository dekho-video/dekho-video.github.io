import React from 'react';
import { t, type Lang } from './i18n';

type Pair = { hi: string; en: string };

export type Notif = {
    id: string;
    initials: string;
    g1: string;
    g2: string;
    title: Pair;
    detail: Pair;
    when: Pair;
    at: number;
};

const pick = (lang: Lang, p: Pair) => (lang === 'hi' ? p.hi : p.en);

// Everything that happens on his channel or on the platform lands here. Seeded
// so the screen is never empty on a fresh install, the same way the catalogue
// ships with sample videos.
export function notifSeed(): Notif[] {
    const now = Date.now();
    const min = 60000;
    return [
        {
            id: 'n-follow-aarav', initials: 'TA', g1: '#6c5ce7', g2: '#00b8d9', at: now - 12 * min,
            title: { hi: 'Aarav ने आपको फ़ॉलो किया', en: 'Aarav started following you' },
            detail: { hi: 'Tech With Aarav · 4,86,000 सब्सक्राइबर', en: 'Tech With Aarav · 4,86,000 subscribers' },
            when: { hi: '12 मिनट पहले', en: '12 min ago' },
        },
        {
            id: 'n-subs', initials: '1.2L', g1: '#ff3d5a', g2: '#ff9d3d', at: now - 48 * min,
            title: { hi: 'आप 1,20,000 सब्सक्राइबर पार कर गए', en: 'You crossed 1,20,000 subscribers' },
            detail: { hi: 'इस हफ़्ते 1,204 नए सब्सक्राइबर आए', en: '1,204 new subscribers this week' },
            when: { hi: '48 मिनट पहले', en: '48 min ago' },
        },
        {
            id: 'n-like-riya', initials: 'CR', g1: '#00b8d9', g2: '#3d5afe', at: now - 2 * 60 * min,
            title: { hi: 'Riya ने आपका वीडियो लाइक किया', en: 'Riya liked your video' },
            detail: { hi: 'iPhone 17 Pro camera test: 5 things nobody tells you', en: 'iPhone 17 Pro camera test: 5 things nobody tells you' },
            when: { hi: '2 घंटे पहले', en: '2 hours ago' },
        },
        {
            id: 'n-comment-studio', initials: 'GG', g1: '#f5b301', g2: '#ff5d3d', at: now - 3 * 60 * min,
            title: { hi: 'Studio setup tour पर 3 नए कमेंट', en: '3 new comments on Studio setup tour' },
            detail: { hi: '"₹40,000 का पूरा हिसाब काम का था" · Gadget Gyaan', en: '"The Rs 40,000 breakdown was so useful" · Gadget Gyaan' },
            when: { hi: '3 घंटे पहले', en: '3 hours ago' },
        },
        {
            id: 'n-likes-batch', initials: '1.2K', g1: '#ff8a3d', g2: '#5c1d3d', at: now - 6 * 60 * min,
            title: { hi: 'AMOLED vs LCD पर 1,284 लाइक', en: '1,284 people liked AMOLED vs LCD' },
            detail: { hi: 'इस वीडियो पर अब 2,10,000 व्यूज़ हैं', en: 'That video now has 2,10,000 views' },
            when: { hi: '6 घंटे पहले', en: '6 hours ago' },
        },
        {
            id: 'n-short-views', initials: 'UK', g1: '#12c2a0', g2: '#0b7a5c', at: now - 9 * 60 * min,
            title: { hi: 'आपका शॉर्ट 50,000 व्यूज़ पार', en: 'Your Short crossed 50,000 views' },
            detail: { hi: 'A ₹500 phone cooler · 96% लोगों ने पूरा देखा', en: 'A ₹500 phone cooler · 96% watched it to the end' },
            when: { hi: '9 घंटे पहले', en: '9 hours ago' },
        },
        {
            id: 'n-follow-batch', initials: '+6', g1: '#3ddc97', g2: '#0aa5ff', at: now - 22 * 60 * min,
            title: { hi: 'आज 6 लोगों ने आपको फ़ॉलो किया', en: '6 people followed you today' },
            detail: { hi: 'Study Buddy, Gadget Gyaan और 4 और', en: 'Study Buddy, Gadget Gyaan and 4 more' },
            when: { hi: '22 घंटे पहले', en: '22 hours ago' },
        },
        {
            id: 'n-mention', initials: 'SB', g1: '#12c2a0', g2: '#0b7a5c', at: now - 26 * 60 * min,
            title: { hi: 'Study Buddy ने पोस्ट में आपका ज़िक्र किया', en: 'Study Buddy mentioned you in a post' },
            detail: { hi: '"इस टेस्ट के लिए @unboxkaran को धन्यवाद"', en: '"Thanks @unboxkaran for the test"' },
            when: { hi: '1 दिन पहले', en: '1 day ago' },
        },
        {
            id: 'n-weekly', initials: 'DK', g1: '#ff3d5a', g2: '#7a1d6b', at: now - 2 * 24 * 60 * min,
            title: { hi: 'आपकी हफ़्ते की रिपोर्ट तैयार है', en: 'Your weekly report is ready' },
            detail: { hi: '4,70,000 व्यूज़ · 38 घंटे वॉच टाइम · 1,204 नए सब्सक्राइबर', en: '4,70,000 views · 38 hours watch time · 1,204 new subscribers' },
            when: { hi: '2 दिन पहले', en: '2 days ago' },
        },
        {
            id: 'n-upload-live', initials: 'DK', g1: '#6c5ce7', g2: '#123a7a', at: now - 4 * 24 * 60 * min,
            title: { hi: 'आपका अपलोड पब्लिश हो गया', en: 'Your upload went live' },
            detail: { hi: 'AMOLED vs LCD: what is actually true · 6:44', en: 'AMOLED vs LCD: what is actually true · 6:44' },
            when: { hi: '4 दिन पहले', en: '4 days ago' },
        },
    ];
}

export function NotificationsScreen({ lang, items, readIds, onMarkRead, onMarkAllRead, onClearAll, onBack }: {
    lang: Lang;
    items: Notif[];
    readIds: string[];
    onMarkRead: (id: string) => void;
    onMarkAllRead: () => void;
    onClearAll: () => void;
    onBack: () => void;
}) {
    const unread = items.filter((n) => !readIds.includes(n.id)).length;

    return <div className="dk-edit dk-notif">
        <div className="dk-edit-top">
            <button type="button" className="dk-edit-back" onClick={onBack} aria-label={t(lang, 'Back')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 5.5L8 12l6.5 6.5" /></svg>
            </button>
            <span className="dk-edit-title">{t(lang, 'Notifications')}</span>
            <span className="dk-edit-spacer" />
        </div>

        <div className="dk-edit-body">
            <div className="dk-notif-bar">
                <span className="dk-notif-count">{unread > 0 ? `${unread} ${t(lang, 'new')}` : t(lang, 'All caught up')}</span>
                <div className="dk-notif-btns">
                    <button type="button" className="dk-btn-ghost dk-btn-sm" onClick={onMarkAllRead} disabled={unread === 0}>{t(lang, 'Mark all read')}</button>
                    <button type="button" className="dk-btn-ghost dk-btn-sm" onClick={onClearAll} disabled={items.length === 0}>{t(lang, 'Clear all')}</button>
                </div>
            </div>

            {items.length === 0
                ? <div className="dk-empty">
                    <span className="dk-empty-icon" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M6.6 10.2a5.4 5.4 0 0 1 10.8 0c0 3.9 1.6 5.6 1.6 5.6H5s1.6-1.7 1.6-5.6Z" /><path d="M10 19a2 2 0 0 0 4 0" /></svg></span>
                    <p className="dk-empty-title">{t(lang, 'No notifications yet')}</p>
                    <p className="dk-empty-body">{t(lang, 'Follows, likes and comments on your channel show up here.')}</p>
                </div>
                : <div className="dk-notif-list">{items.map((n) => {
                    const read = readIds.includes(n.id);
                    return <button key={n.id} type="button" className={`dk-notif-row${read ? '' : ' is-unread'}`} onClick={() => onMarkRead(n.id)}>
                        <span className="dk-notif-av" style={{ background: `linear-gradient(135deg, ${n.g1}, ${n.g2})` }} aria-hidden="true">{n.initials}</span>
                        <span className="dk-notif-main">
                            <span className="dk-notif-title">{pick(lang, n.title)}</span>
                            <span className="dk-notif-detail">{pick(lang, n.detail)}</span>
                            <span className="dk-notif-when">{pick(lang, n.when)}</span>
                        </span>
                        {!read && <span className="dk-notif-dot" aria-label={t(lang, 'Unread')} />}
                    </button>;
                })}</div>}
        </div>
    </div>;
}
