import React, { useEffect, useRef, useState } from 'react';
import { APP_NAME, APP_NAME_HI } from './brand';
import { wipeAccount } from './wipe';
import { LEGAL_DOCS, LEGAL_UPDATED_EN, LEGAL_UPDATED_HI, LEGAL_VERSION, GRIEVANCE_EMAIL, grievanceEmailRow, legalById, operatorName,
    GRIEVANCE_OFFICER_NAME_EN, GRIEVANCE_OFFICER_NAME_HI, GRIEVANCE_DESIGNATION_EN, GRIEVANCE_DESIGNATION_HI, POSTAL_ADDRESS_EN, POSTAL_ADDRESS_HI,
    type LegalDoc } from './legal';

import { LANGS, LANG_KEY, type Lang } from './i18n';
export { LANG_KEY };
export type { Lang };
export const AGE_KEY = 'dekho.agegate.v1';
export const CONSENT_KEY = 'dekho.consent.v1';
export const BLOCKS_KEY = 'dekho.blocks.v1';
export const REPORTS_KEY = 'dekho.reports.v1';
export const GRIEVANCES_KEY = 'dekho.grievances.v1';
export const SGI_KEY = 'dekho.sgi.v1';
export const SAVED_KEY = 'dekho.saved.v1';

export const APP_VERSION = '1.0';

/* ---------- small helpers ---------- */

export function readJSON<T>(key: string, fallback: T): T {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return (parsed ?? fallback) as T;
    } catch { return fallback; }
}

export function writeJSON(key: string, value: unknown) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full */ }
}

const pad = (n: number) => String(n).padStart(2, '0');

export function ticketId(prefix: string) {
    const d = new Date();
    const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `${prefix}-${stamp}-${rand}`;
}

export function istNow() {
    return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(new Date()) + ' IST';
}

type Bi = { hi: string; en: string };
const pick = (lang: Lang, b: Bi) => (lang === 'hi' ? b.hi : b.en);

/* ---------- shared bits ---------- */

function BackArrow() {
    return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5" /></svg>;
}

function Chevron() {
    return <span className="dk-set-chev" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 5.5L8 12l6.5 6.5" /></svg></span>;
}

export function LangSwitch({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
    return <div className="dk-lang" role="group" aria-label="Language">
        <button type="button" className={`dk-lang-btn${lang === 'hi' ? ' is-on' : ''}`} aria-pressed={lang === 'hi'} onClick={() => onChange('hi')}>हिंदी</button>
        <button type="button" className={`dk-lang-btn${lang === 'en' ? ' is-on' : ''}`} aria-pressed={lang === 'en'} onClick={() => onChange('en')}>EN</button>
    </div>;
}

function ScreenHead({ title, onBack, lang, onLang }: { title: string; onBack: () => void; lang: Lang; onLang: (l: Lang) => void }) {
    return <div className="dk-edit-top">
        <button type="button" className="dk-edit-back" onClick={onBack} aria-label={lang === 'hi' ? 'वापस' : 'Back'}><BackArrow /></button>
        <span className="dk-edit-title">{title}</span>
        <LangSwitch lang={lang} onChange={onLang} />
    </div>;
}

/* Renders legal text. The documents arrive from legal.ts with their real values
   already filled in, so there is no placeholder path here to fall back on: a line
   is either real text or it is not shown. */
function LegalText({ text }: { text: string; lang: Lang }) {
    return <div className="dk-legal-body">
        {text.split('\n').map((line, i) => line.trim()
            ? <p key={i} className="dk-legal-line">{line}</p>
            : <span key={i} className="dk-legal-gap" />)}
    </div>;
}

/* ---------- age gate ---------- */

type AgeGateRecord = { answeredAt: string; answer: '18+' | 'under18'; version: string };

export function readAgeGate(): AgeGateRecord | null {
    const v = readJSON<AgeGateRecord | null>(AGE_KEY, null);
    return v && v.answer ? v : null;
}

export function AgeGate({ lang, onLang, onAnswer }: { lang: Lang; onLang: (l: Lang) => void; onAnswer: (answer: '18+' | 'under18') => void }) {
    const [blocked, setBlocked] = useState(false);
    const boxRef = useRef<HTMLDivElement | null>(null);
    // A dialog has to hold focus: put it on the first answer and keep Tab inside
    // until the person answers.
    useEffect(() => {
        const box = boxRef.current;
        if (!box) return;
        const focusables = () => Array.from(box.querySelectorAll<HTMLElement>('button:not([disabled])'));
        (box.querySelector<HTMLElement>('.dk-gate-card .dk-btn-primary') || focusables()[0])?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Tab') return;
            const list = focusables();
            if (list.length === 0) return;
            const first = list[0];
            const last = list[list.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [blocked]);
    return <div className="dk-gate" role="dialog" aria-modal="true" aria-labelledby="dk-gate-title" ref={boxRef}>
        <div className="dk-gate-lang"><LangSwitch lang={lang} onChange={onLang} /></div>
        {!blocked ? <div className="dk-gate-card">
            <span className="dk-gate-mark" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3.4l7.4 3v5.2c0 4.4-3.1 7.6-7.4 9-4.3-1.4-7.4-4.6-7.4-9V6.4z" /><path d="M8.6 12.1l2.4 2.4 4.4-4.6" /></svg></span>
            <h1 className="dk-gate-title" id="dk-gate-title">{pick(lang, { hi: 'शुरू करने से पहले', en: 'Before you start' })}</h1>
            <p className="dk-gate-body">{pick(lang, {
                hi: `${APP_NAME_HI} अभी 18 साल या उससे ज़्यादा उम्र के लोगों के लिए है। नीचे अपनी उम्र बताइए।`,
                en: `${APP_NAME} is for people aged 18 and above right now. Please tell us your age.`,
            })}</p>
            <p className="dk-gate-q">{pick(lang, { hi: 'क्या आपकी उम्र 18 साल या उससे ज़्यादा है?', en: 'Are you 18 or older?' })}</p>
            <button type="button" className="dk-btn-primary is-wide" onClick={() => onAnswer('18+')}>{pick(lang, { hi: 'हाँ, 18 या ज़्यादा', en: 'Yes, 18 or older' })}</button>
            <button type="button" className="dk-btn-ghost is-wide" onClick={() => setBlocked(true)}>{pick(lang, { hi: 'नहीं, 18 से कम', en: 'No, under 18' })}</button>
        </div> : <div className="dk-gate-card">
            <h1 className="dk-gate-title">{pick(lang, { hi: 'अभी नहीं', en: 'Not yet' })}</h1>
            <p className="dk-gate-body">{pick(lang, {
                hi: `माफ़ कीजिए, ${APP_NAME_HI} अभी सिर्फ़ 18 साल या उससे ज़्यादा उम्र के लिए है। 18 से कम उम्र के लिए माँ-बाप की सहमति ज़रूरी है, और वह अभी बना नहीं है।`,
                en: `Sorry, ${APP_NAME} is only for people aged 18 and above right now. For anyone under 18 we need verified consent from a parent or guardian, and that is not built yet.`,
            })}</p>
            <p className="dk-gate-note">{pick(lang, {
                hi: 'आप बिना खाते के वीडियो देख सकते हैं, लेकिन आपकी देखी हुई वीडियो की लिस्ट सेव नहीं होगी और आप वीडियो अपलोड नहीं कर पाएँगे।',
                en: 'You can still watch videos without an account, but your watch history will not be saved and you will not be able to upload.',
            })}</p>
            <button type="button" className="dk-btn-primary is-wide" onClick={() => onAnswer('under18')}>{pick(lang, { hi: 'समझ गया', en: 'Got it' })}</button>
        </div>}
    </div>;
}

/* ---------- settings ---------- */

export type SettingsTarget =
    | 'edit' | 'consent' | 'download' | 'blocked' | 'delete'
    | 'legal:privacy' | 'legal:terms' | 'legal:guidelines' | 'legal:copyright' | 'legal:ai'
    | 'grievance' | 'officer' | 'gac' | 'problem';

function Row({ icon, title, sub, onClick }: { icon: React.ReactNode; title: string; sub?: string; onClick: () => void }) {
    return <button type="button" className="dk-action-row" onClick={onClick}>
        <span className="dk-action-icon">{icon}</span>
        <span className="dk-action-main">
            <span className="dk-action-title">{title}</span>
            {sub && <span className="dk-action-sub">{sub}</span>}
        </span>
        <Chevron />
    </button>;
}

function InfoRow({ title, value }: { title: string; value: React.ReactNode }) {
    return <div className="dk-info-row">
        <span className="dk-info-title">{title}</span>
        <span className="dk-info-value">{value}</span>
    </div>;
}

const docIcon = <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3.5h7.5L19 9v11.5H6z" /><path d="M13.2 3.6V9H19" /></svg>;
const shieldIcon = <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3.4l7.4 3v5.2c0 4.4-3.1 7.6-7.4 9-4.3-1.4-7.4-4.6-7.4-9V6.4z" /></svg>;
const userIcon = <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8.4" r="3.6" /><path d="M5 20c1.3-3.5 3.9-5.1 7-5.1s5.7 1.6 7 5.1" /></svg>;
const helpIcon = <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8.4" /><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.9" /><circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none" /></svg>;
const lockIcon = <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="4.6" y="10.4" width="14.8" height="9.6" rx="2.4" /><path d="M8.4 10.4V8a3.6 3.6 0 0 1 7.2 0v2.4" /><path d="M12 14.2v2.2" /></svg>;
const downloadIcon = <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v10.4" /><path d="M7.6 10.6L12 15l4.4-4.4" /><path d="M5 19.4h14" /></svg>;
const banIcon = <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8.2" /><path d="M6.4 17.6L17.6 6.4" /></svg>;
const trashIcon = <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M5.4 7.4h13.2" /><path d="M9.4 7.4V5.2h5.2v2.2" /><path d="M7 7.4l.9 12.2h8.2L17 7.4" /><path d="M10.4 10.8v6M13.6 10.8v6" /></svg>;
const mailIcon = <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3.6" y="5.6" width="16.8" height="12.8" rx="2.4" /><path d="M4.4 7.2L12 13l7.6-5.8" /></svg>;
const scaleIcon = <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4.2v15.4" /><path d="M6.6 6.4h10.8" /><path d="M4.4 15.2l2.6-6 2.6 6a2.9 2.9 0 0 1-5.2 0z" /><path d="M14.4 15.2l2.6-6 2.6 6a2.9 2.9 0 0 1-5.2 0z" /></svg>;
const alertIcon = <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4.4l8 14.2H4z" /><path d="M12 9.6v4.2" /><circle cx="12" cy="16.4" r="0.9" fill="currentColor" stroke="none" /></svg>;

export type ThemeId = 'amoled' | 'default' | 'white';
const THEMES: { id: ThemeId; label: string; note: string; hi: string; hiNote: string }[] = [
    { id: 'amoled', label: 'AMOLED', note: 'Pure black', hi: 'AMOLED', hiNote: 'Pure black' },
    { id: 'default', label: 'Default', note: 'Dark grey', hi: 'Default', hiNote: 'Dark grey' },
    { id: 'white', label: 'White', note: 'Light', hi: 'White', hiNote: 'Light' },
];

export function SettingsScreen({ lang, onLang, onBack, onGo, theme, onTheme }: { lang: Lang; onLang: (l: Lang) => void; onBack: () => void; onGo: (t: SettingsTarget) => void; theme: ThemeId; onTheme: (t: ThemeId) => void }) {
    const blockedCount = readJSON<{ id: string }[]>(BLOCKS_KEY, []).length;
    const legalRows: { id: string; hi: string; en: string }[] = [
        { id: 'terms', hi: 'इस्तेमाल की शर्तें', en: 'Terms of Use' },
        { id: 'privacy', hi: 'प्राइवेसी पॉलिसी', en: 'Privacy Policy' },
        { id: 'guidelines', hi: 'कम्युनिटी गाइडलाइन्स', en: 'Community Guidelines' },
        { id: 'copyright', hi: 'कॉपीराइट नीति', en: 'Copyright Policy' },
        { id: 'ai', hi: 'AI कंटेंट के नियम', en: 'AI content rules' },
    ];
    const docSub = lang === 'hi' ? `v${LEGAL_VERSION} · अपडेट ${LEGAL_UPDATED_HI}` : `v${LEGAL_VERSION} · Updated ${LEGAL_UPDATED_EN}`;
    return <div className="dk-edit dk-settings">
        <ScreenHead title={pick(lang, { hi: 'सेटिंग्स', en: 'Settings' })} onBack={onBack} lang={lang} onLang={onLang} />
        <div className="dk-edit-body">
            <h2 className="dk-set-h">{pick(lang, { hi: 'खाता', en: 'Account' })}</h2>
            <div className="dk-action-list">
                <Row icon={userIcon} title={pick(lang, { hi: 'चैनल सेटिंग्स', en: 'Channel settings' })} sub={pick(lang, { hi: 'नाम, हैंडल, फ़ोटो और ईमेल', en: 'Name, handle, photo and email' })} onClick={() => onGo('edit')} />
            </div>

            <h2 className="dk-set-h">{pick(lang, { hi: 'प्राइवेसी और सुरक्षा', en: 'Privacy & security' })}</h2>
            <div className="dk-action-list">
                <Row icon={lockIcon} title={pick(lang, { hi: 'मेरी सहमति', en: 'My consent' })} sub={pick(lang, { hi: 'कौन सी अनुमति दी है, वापस लें', en: 'See and withdraw what you allowed' })} onClick={() => onGo('consent')} />
                <Row icon={downloadIcon} title={pick(lang, { hi: 'मेरा डेटा डाउनलोड करें', en: 'Download my data' })} sub={pick(lang, { hi: 'आपकी जानकारी की कॉपी', en: 'A copy of your information' })} onClick={() => onGo('download')} />
                <Row icon={banIcon} title={pick(lang, { hi: 'ब्लॉक किए चैनल', en: 'Blocked channels' })} sub={blockedCount > 0 ? (lang === 'hi' ? `${blockedCount} चैनल ब्लॉक हैं` : `${blockedCount} blocked`) : pick(lang, { hi: 'जिन्हें आपने ब्लॉक किया', en: 'Channels you blocked' })} onClick={() => onGo('blocked')} />
                <Row icon={trashIcon} title={pick(lang, { hi: 'खाता और डेटा डिलीट करें', en: 'Delete account and data' })} sub={pick(lang, { hi: 'स्थायी रूप से हटाएँ', en: 'Permanently remove' })} onClick={() => onGo('delete')} />
            </div>

            <h2 className="dk-set-h">{pick(lang, { hi: 'भाषा', en: 'Language' })}</h2>
            <div className="dk-set-info">
                <div className="dk-lang-head">{pick(lang, { hi: 'ऐप की भाषा', en: 'App language' })}</div>
                {LANGS.map((l) => <button key={l.id} type="button" role="radio" aria-checked={lang === l.id} className={`dk-lang-opt${lang === l.id ? ' is-on' : ''}`} onClick={() => onLang(l.id)}>
                    <span className="dk-lang-dot" aria-hidden="true" />
                    <span className="dk-lang-name">{l.label}</span>
                    {l.native !== l.label && <span className="dk-lang-native">{l.native}</span>}
                </button>)}
                <p className="dk-lang-note">{pick(lang, { hi: 'चुनते ही पूरी ऐप उसी भाषा में बदल जाएगी। यह चुनाव इस फ़ोन पर सेव रहेगा।', en: 'The whole app switches as soon as you pick. The choice stays saved on this phone.' })}</p>
            </div>

            <h2 className="dk-set-h">{pick(lang, { hi: 'थीम', en: 'Theme' })}</h2>
            <div className="dk-themes" role="radiogroup" aria-label={pick(lang, { hi: 'थीम', en: 'Theme' })}>
                {THEMES.map((th) => <button key={th.id} type="button" role="radio" aria-checked={theme === th.id} className={`dk-theme${theme === th.id ? ' is-active' : ''}`} onClick={() => onTheme(th.id)}>
                    <span className={`dk-swatch sw-${th.id}`} aria-hidden="true"><span className="dk-swatch-bar" /><span className="dk-swatch-bar is-short" /></span>
                    <span className="dk-theme-label">{lang === 'hi' ? th.hi : th.label}</span>
                    <span className="dk-theme-note">{lang === 'hi' ? th.hiNote : th.note}</span>
                    {theme === th.id && <span className="dk-theme-check"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.8 12.6l4.9 4.9L19.4 6.8" /></svg></span>}
                </button>)}
            </div>
            <p className="dk-note">{pick(lang, { hi: 'थीम और सब्सक्रिप्शन इस फ़ोन पर सेव रहते हैं।', en: 'Theme and subscriptions stay saved on this phone.' })}</p>

            <h2 className="dk-set-h">{pick(lang, { hi: 'नियम और नीतियाँ', en: 'Rules & policies' })}</h2>
            <div className="dk-action-list">
                {legalRows.map((d) => <Row key={d.id} icon={docIcon} title={lang === 'hi' ? d.hi : d.en} sub={docSub} onClick={() => onGo(`legal:${d.id}` as SettingsTarget)} />)}
            </div>

            <h2 className="dk-set-h">{pick(lang, { hi: 'मदद और शिकायत', en: 'Help & complaints' })}</h2>
            <div className="dk-action-list">
                <Row icon={mailIcon} title={pick(lang, { hi: 'शिकायत दर्ज करें', en: 'File a grievance' })} sub={pick(lang, { hi: '24 घंटे में जवाब, 7 दिन में हल', en: 'Reply in 24 hours, resolved in 7 days' })} onClick={() => onGo('grievance')} />
                <Row icon={userIcon} title={pick(lang, { hi: 'शिकायत अधिकारी', en: 'Grievance Officer' })} sub={GRIEVANCE_EMAIL
                    ? pick(lang, { hi: 'नाम, पद, ईमेल, पता', en: 'Name, designation, email, address' })
                    : pick(lang, { hi: 'नाम, पद, पता', en: 'Name, designation, address' })} onClick={() => onGo('officer')} />
                <Row icon={scaleIcon} title={pick(lang, { hi: 'ऊपरी अपील (GAC)', en: 'Appeal to the GAC' })} sub={pick(lang, { hi: 'शिकायत हल न हो तो 30 दिन में', en: 'If unresolved, within 30 days' })} onClick={() => onGo('gac')} />
                <Row icon={alertIcon} title={pick(lang, { hi: 'किसी समस्या की रिपोर्ट करें', en: 'Report a problem' })} sub={pick(lang, { hi: 'ऐप में गड़बड़ी या गलत कंटेंट', en: 'A bug or bad content' })} onClick={() => onGo('problem')} />
            </div>

            <h2 className="dk-set-h">{pick(lang, { hi: 'ऐप के बारे में', en: 'About' })}</h2>
            <div className="dk-set-info">
                <InfoRow title={pick(lang, { hi: 'ऐप का नाम और वर्ज़न', en: 'App name and version' })} value={`${APP_NAME} · v${APP_VERSION}`} />
                <InfoRow title={pick(lang, { hi: 'चलाने वाला', en: 'Operated by' })} value={operatorName(lang)} />
                {/* The contact row exists only once there is an address to show. */}
                {GRIEVANCE_EMAIL && <InfoRow title={pick(lang, { hi: 'संपर्क', en: 'Contact' })} value={GRIEVANCE_EMAIL} />}
                <InfoRow title={pick(lang, { hi: 'नियम कब बदले', en: 'Rules last changed' })} value={lang === 'hi' ? LEGAL_UPDATED_HI : LEGAL_UPDATED_EN} />
            </div>

            <p className="dk-set-foot">{pick(lang, {
                hi: `${APP_NAME_HI} भारत में बना एक वीडियो ऐप है। यहाँ अपलोड होने वाले वीडियो यूज़र के हैं, ऐप के नहीं।`,
                en: `${APP_NAME} is a video app made in India. Videos uploaded here belong to the users, not to the app.`,
            })}</p>
        </div>
    </div>;
}

/* ---------- legal document page ---------- */

export function LegalScreen({ docId, lang, onLang, onBack }: { docId: string; lang: Lang; onLang: (l: Lang) => void; onBack: () => void }) {
    const doc: LegalDoc | undefined = legalById(docId);
    const body = doc ? (lang === 'hi' ? doc.hi : doc.en) : '';
    return <div className="dk-edit dk-legal">
        <ScreenHead title={doc ? (lang === 'hi' ? doc.titleHi : doc.titleEn) : ''} onBack={onBack} lang={lang} onLang={onLang} />
        <div className="dk-edit-body">
            <p className="dk-legal-meta">
                {lang === 'hi' ? `वर्ज़न ${LEGAL_VERSION} · अपडेट ${LEGAL_UPDATED_HI}` : `Version ${LEGAL_VERSION} · Updated ${LEGAL_UPDATED_EN}`}
            </p>
            <LegalText text={body} lang={lang} />
        </div>
    </div>;
}

/* ---------- grievance ---------- */

const GRIEVANCE_CATEGORIES: { id: string; hi: string; en: string }[] = [
    { id: 'video', hi: 'वीडियो', en: 'Video' },
    { id: 'channel', hi: 'चैनल', en: 'Channel' },
    { id: 'comment', hi: 'कमेंट', en: 'Comment' },
    { id: 'account', hi: 'खाता', en: 'Account' },
    { id: 'app', hi: 'ऐप में गड़बड़ी', en: 'App problem' },
    { id: 'privacy', hi: 'प्राइवेसी', en: 'Privacy' },
    { id: 'copyright', hi: 'कॉपीराइट', en: 'Copyright' },
];

export function GrievanceScreen({ lang, onLang, onBack, preset }: { lang: Lang; onLang: (l: Lang) => void; onBack: () => void; preset?: string }) {
    const [name, setName] = useState('');
    const [contact, setContact] = useState('');
    const [category, setCategory] = useState(preset ?? '');
    const [link, setLink] = useState('');
    const [details, setDetails] = useState('');
    const [error, setError] = useState('');
    const [ticket, setTicket] = useState('');

    const submit = () => {
        if (!contact.trim()) { setError(pick(lang, { hi: 'ईमेल या मोबाइल डालिए, वरना जवाब नहीं भेज पाएँगे', en: 'Add an email or mobile so we can reply' })); return; }
        if (!category) { setError(pick(lang, { hi: 'चुनिए किस बारे में है', en: 'Choose what it is about' })); return; }
        if (!details.trim()) { setError(pick(lang, { hi: 'थोड़ा लिखिए कि क्या दिक्कत है', en: 'Write a line about the problem' })); return; }
        setError('');
        const id = ticketId('DKN-G');
        const rows = readJSON<any[]>(GRIEVANCES_KEY, []);
        rows.push({ ticket_id: id, name, contact, category, link, details, created_at: istNow(), ack_due_at: '24h', resolve_due_at: '7d', status: 'open' });
        writeJSON(GRIEVANCES_KEY, rows);
        setTicket(id);
    };

    return <div className="dk-edit">
        <ScreenHead title={pick(lang, { hi: 'शिकायत दर्ज करें', en: 'File a grievance' })} onBack={onBack} lang={lang} onLang={onLang} />
        <div className="dk-edit-body">
            {ticket ? <div className="dk-done">
                <span className="dk-done-mark" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M4.8 12.6l4.9 4.9L19.4 6.8" /></svg></span>
                {/* While there is no grievance address nothing leaves the phone, so
                    the confirmation says exactly that. The moment GRIEVANCE_EMAIL is
                    set, the same screen says it has been sent. */}
                <p className="dk-done-title">{GRIEVANCE_EMAIL
                    ? (lang === 'hi' ? `शिकायत भेज दी गई है। नंबर: ${ticket}। 24 घंटे में जवाब मिलेगा और 7 दिन में हल होगा।` : `Grievance sent. Reference: ${ticket}. We will reply within 24 hours and resolve within 7 days.`)
                    : (lang === 'hi' ? `शिकायत इस फ़ोन पर सेव हो गई। नंबर: ${ticket}। अभी यह कहीं भेजी नहीं गई है: ग्रीवांस ईमेल चालू होते ही यह उसी पते पर भेजी जाएगी। तब तक किसी का जवाब नहीं आ सकता।` : `Grievance saved on this phone. Reference: ${ticket}. It has not been sent anywhere yet: it will go to the grievance email as soon as that address is live. Until then no one can reply.`)}</p>
                <button type="button" className="dk-btn-ghost is-wide" onClick={onBack}>{pick(lang, { hi: 'वापस जाएँ', en: 'Back' })}</button>
            </div> : <>
                <p className="dk-edit-intro">{pick(lang, { hi: 'किसी भी वीडियो, चैनल, कमेंट या ऐप की समस्या के लिए यहाँ शिकायत करें।', en: 'Complain here about any video, channel, comment or app problem.' })}</p>
                <div className="dk-edit-group">
                    <label className="dk-field"><span className="dk-field-label">{pick(lang, { hi: 'आपका नाम (ज़रूरी नहीं)', en: 'Your name (optional)' })}</span>
                        <input className="dk-input" value={name} onChange={(e) => setName(e.target.value)} />
                    </label>
                    <label className="dk-field"><span className="dk-field-label">{pick(lang, { hi: 'ईमेल या मोबाइल (जवाब के लिए ज़रूरी)', en: 'Email or mobile (required for our reply)' })}<span className="dk-req"> *</span></span>
                        <input className="dk-input" value={contact} inputMode="email" autoCapitalize="none" onChange={(e) => setContact(e.target.value)} />
                    </label>
                    <label className="dk-field"><span className="dk-field-label">{pick(lang, { hi: 'किस बारे में है?', en: 'What is it about?' })}<span className="dk-req"> *</span></span>
                        <select className="dk-input dk-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                            <option value="">{pick(lang, { hi: 'चुनिए', en: 'Choose' })}</option>
                            {GRIEVANCE_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{lang === 'hi' ? c.hi : c.en}</option>)}
                        </select>
                    </label>
                    <label className="dk-field"><span className="dk-field-label">{pick(lang, { hi: 'लिंक (अगर है)', en: 'Link (if any)' })}</span>
                        <input className="dk-input" value={link} inputMode="url" autoCapitalize="none" onChange={(e) => setLink(e.target.value)} />
                    </label>
                    <label className="dk-field"><span className="dk-field-label">{pick(lang, { hi: 'पूरी बात लिखिए', en: 'Tell us in detail' })}<span className="dk-field-counter">{details.length}/1000</span></span>
                        <textarea className="dk-input dk-textarea" maxLength={1000} rows={4} value={details} onChange={(e) => setDetails(e.target.value)} />
                    </label>
                    {error && <p className="dk-field-error">{error}</p>}
                </div>
                <button type="button" className="dk-btn-primary is-wide dk-mt" onClick={submit}>{pick(lang, { hi: 'शिकायत भेजें', en: 'Submit grievance' })}</button>
                <div className="dk-officer">
                    <p className="dk-officer-h">{pick(lang, { hi: 'शिकायत अधिकारी', en: 'Grievance Officer' })}</p>
                    {[
                        { hi: 'नाम', en: 'Name', value: lang === 'hi' ? GRIEVANCE_OFFICER_NAME_HI : GRIEVANCE_OFFICER_NAME_EN },
                        { hi: 'पद', en: 'Designation', value: lang === 'hi' ? GRIEVANCE_DESIGNATION_HI : GRIEVANCE_DESIGNATION_EN },
                        { hi: 'ईमेल', en: 'Email', value: grievanceEmailRow(lang) ? GRIEVANCE_EMAIL : '' },
                        { hi: 'पता', en: 'Address', value: lang === 'hi' ? POSTAL_ADDRESS_HI : POSTAL_ADDRESS_EN },
                    ].filter((r) => r.value).map((r, i) => <div key={i} className="dk-officer-row"><span>{lang === 'hi' ? r.hi : r.en}</span><span>{r.value}</span></div>)}
                    <div className="dk-officer-row"><span>{pick(lang, { hi: 'समय', en: 'Hours' })}</span><span>{pick(lang, { hi: 'सोमवार से शुक्रवार, सुबह 10 से शाम 6 बजे तक', en: 'Monday to Friday, 10 am to 6 pm' })}</span></div>
                </div>
                <p className="dk-officer-h dk-mt">{pick(lang, { hi: 'हमारा वादा', en: 'Our commitment' })}</p>
                <ul className="dk-bullets">
                    <li>{pick(lang, { hi: '24 घंटे में पावती।', en: 'Acknowledgement in 24 hours.' })}</li>
                    <li>{pick(lang, { hi: '7 दिन में हल।', en: 'Resolution in 7 days.' })}</li>
                    <li>{pick(lang, { hi: 'यौन सामग्री, निजी तस्वीरें, नकल या डीपफेक की शिकायत पर 24 घंटे में कार्रवाई।', en: 'Action within 24 hours for complaints about sexual content, private images, impersonation or deepfakes.' })}</li>
                    <li>{pick(lang, { hi: 'अदालत के आदेश या सरकारी सूचना पर 36 घंटे में कार्रवाई।', en: 'Action within 36 hours on a court order or a reasoned government intimation.' })}</li>
                </ul>
                <p className="dk-legal-line dk-mt">{pick(lang, { hi: 'अगर आपको जवाब ठीक न लगे या समय पर न मिले, तो आप 30 दिन के अंदर सरकार की ग्रीवांस अपीलेट कमेटी में अपील कर सकते हैं: ', en: 'If you are unhappy with the response, or it is not resolved in time, you may appeal to the Government\'s Grievance Appellate Committee within 30 days: ' })}
                    <a className="dk-link" href="https://gac.gov.in" target="_blank" rel="noopener noreferrer">gac.gov.in</a>
                </p>
            </>}
        </div>
    </div>;
}

export function GacScreen({ lang, onLang, onBack }: { lang: Lang; onLang: (l: Lang) => void; onBack: () => void }) {
    return <div className="dk-edit">
        <ScreenHead title={pick(lang, { hi: 'ऊपरी अपील (GAC)', en: 'Appeal to the GAC' })} onBack={onBack} lang={lang} onLang={onLang} />
        <div className="dk-edit-body">
            <p className="dk-legal-line">{pick(lang, {
                hi: 'अगर हमारे जवाब से आप संतुष्ट नहीं हैं, या आपकी शिकायत 7 दिन में हल नहीं हुई, तो आप शिकायत के 30 दिन के अंदर सरकार की ग्रीवांस अपीलेट कमेटी (Grievance Appellate Committee) में अपील कर सकते हैं।',
                en: 'If you are not satisfied with our reply, or your complaint is not resolved within 7 days, you may appeal to the Government\'s Grievance Appellate Committee within 30 days of your complaint.',
            })}</p>
            <p className="dk-legal-line">{pick(lang, {
                hi: 'अपील इस वेबसाइट पर की जा सकती है: ',
                en: 'You can file the appeal here: ',
            })}<a className="dk-link" href="https://gac.gov.in" target="_blank" rel="noopener noreferrer">gac.gov.in</a></p>
            <p className="dk-legal-line">{pick(lang, {
                hi: 'कानूनी आधार: IT Rules 2021 का नियम 3A। कमेटी का आदेश हम पर लागू होता है।',
                en: 'Legal basis: rule 3A of the IT Rules 2021. The Committee\'s order is binding on us.',
            })}</p>
        </div>
    </div>;
}

export function OfficerScreen({ lang, onLang, onBack }: { lang: Lang; onLang: (l: Lang) => void; onBack: () => void }) {
    const doc = legalById('grievance');
    return <div className="dk-edit dk-legal">
        <ScreenHead title={pick(lang, { hi: 'शिकायत अधिकारी', en: 'Grievance Officer' })} onBack={onBack} lang={lang} onLang={onLang} />
        <div className="dk-edit-body">
            <p className="dk-legal-meta">{pick(lang, { hi: 'IT Rules 2021 के नियम 3(2)(a) के तहत', en: 'Under rule 3(2)(a) of the IT Rules 2021' })}</p>
            {doc && <LegalText text={lang === 'hi' ? doc.hi : doc.en} lang={lang} />}
        </div>
    </div>;
}

/* ---------- consent ---------- */

type ConsentState = { personalisation: boolean; notifications: boolean; anonymousUsage: boolean; at: string };

export function readConsent(): ConsentState {
    return readJSON<ConsentState>(CONSENT_KEY, { personalisation: false, notifications: false, anonymousUsage: false, at: '' });
}

export function ConsentScreen({ lang, onLang, onBack }: { lang: Lang; onLang: (l: Lang) => void; onBack: () => void }) {
    const [state, setState] = useState<ConsentState>(readConsent());
    const [record, setRecord] = useState(false);
    const toggle = (k: 'personalisation' | 'notifications' | 'anonymousUsage') => {
        const next = { ...state, [k]: !state[k], at: istNow() };
        setState(next);
        writeJSON(CONSENT_KEY, next);
    };
    const rows: { k: 'personalisation' | 'notifications' | 'anonymousUsage'; hi: string; en: string; subHi: string; subEn: string }[] = [
        { k: 'personalisation', hi: 'मेरे देखे वीडियो से सुझाव', en: 'Suggestions from what I watch', subHi: 'बंद करने पर सुझाव आपकी देखी वीडियो से नहीं बनेंगे', subEn: 'If off, suggestions are not built from your watch history' },
        { k: 'notifications', hi: 'नोटिफिकेशन', en: 'Notifications', subHi: 'नए वीडियो और अपडेट के नोटिफिकेशन', subEn: 'Notifications about new videos and updates' },
        { k: 'anonymousUsage', hi: 'ऐप सुधारने के लिए बिना नाम की जानकारी', en: 'Anonymous usage to improve the app', subHi: 'कौन सी स्क्रीन कितनी बार खुली, बिना आपकी पहचान', subEn: 'Which screens are used, without identifying you' },
    ];
    return <div className="dk-edit">
        <ScreenHead title={pick(lang, { hi: 'मेरी सहमति', en: 'My consent' })} onBack={onBack} lang={lang} onLang={onLang} />
        <div className="dk-edit-body">
            <p className="dk-edit-intro">{pick(lang, { hi: 'हर स्विच अपने आप बदलता है — जितना आसान चालू करना है, उतना ही आसान बंद करना।', en: 'Each switch changes at once. Turning one off is as easy as turning it on.' })}</p>
            <div className="dk-switch-list">
                {rows.map((r) => <div key={r.k} className="dk-switch-row">
                    <div className="dk-switch-lines">
                        <span className="dk-switch-title">{lang === 'hi' ? r.hi : r.en}</span>
                        <span className="dk-switch-sub">{lang === 'hi' ? r.subHi : r.subEn}</span>
                    </div>
                    <button type="button" role="switch" aria-checked={state[r.k]} aria-label={lang === 'hi' ? r.hi : r.en} className={`dk-switch${state[r.k] ? ' is-on' : ''}`} onClick={() => toggle(r.k)}>
                        <span className="dk-switch-knob" />
                    </button>
                </div>)}
            </div>
            <p className="dk-note">{pick(lang, {
                hi: 'सहमति वापस लेने पर भी ऐप चलेगा। सिर्फ़ वो सुविधा बंद होगी जो उस सहमति से चलती है। आपकी सहमति का रिकॉर्ड हम रखते हैं।',
                en: 'Withdrawing consent will not stop the app. Only the feature that depends on it stops. We keep a record of your consent choices.',
            })}</p>
            <button type="button" className="dk-linkbtn" onClick={() => setRecord(!record)}>{pick(lang, { hi: 'मेरी सहमति का रिकॉर्ड देखें', en: 'See my consent record' })}</button>
            {record && <div className="dk-set-info">
                <InfoRow title={pick(lang, { hi: 'आखिरी बदलाव', en: 'Last change' })} value={state.at || (lang === 'hi' ? 'अभी कोई नहीं' : 'None yet')} />
                <InfoRow title={pick(lang, { hi: 'सुझाव', en: 'Suggestions' })} value={state.personalisation ? (lang === 'hi' ? 'चालू' : 'On') : (lang === 'hi' ? 'बंद' : 'Off')} />
                <InfoRow title={pick(lang, { hi: 'नोटिफिकेशन', en: 'Notifications' })} value={state.notifications ? (lang === 'hi' ? 'चालू' : 'On') : (lang === 'hi' ? 'बंद' : 'Off')} />
                <InfoRow title={pick(lang, { hi: 'बिना नाम की जानकारी', en: 'Anonymous usage' })} value={state.anonymousUsage ? (lang === 'hi' ? 'चालू' : 'On') : (lang === 'hi' ? 'बंद' : 'Off')} />
            </div>}
        </div>
    </div>;
}

/* ---------- download my data ---------- */

type DataRequest = { requestedAt: string; readyAt: string; expiresAt: string };

export function DownloadScreen({ lang, onLang, onBack }: { lang: Lang; onLang: (l: Lang) => void; onBack: () => void }) {
    const [req, setReq] = useState<DataRequest | null>(readJSON<DataRequest | null>('dekho.datarequest.v1', null));
    const request = () => {
        const now = new Date();
        const next: DataRequest = { requestedAt: istNow(), readyAt: istNow(), expiresAt: istNow() };
        next.expiresAt = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(new Date(now.getTime() + 7 * 86400000));
        writeJSON('dekho.datarequest.v1', next);
        setReq(next);
    };
    const download = () => {
        const bundle = {
            app: `${APP_NAME} v${APP_VERSION}`,
            generatedAt: istNow(),
            note: 'This copy contains only what is stored on this phone.',
            channel: readJSON('dekho.channel.v1', null),
            subscriptions: readJSON('dekho.subs.v1', []),
            theme: readJSON('dekho.theme.v1', null),
            consent: readConsent(),
            ageGate: readJSON(AGE_KEY, null),
            blockedChannels: readJSON(BLOCKS_KEY, []),
            saved: readJSON(SAVED_KEY, []),
            reports: readJSON(REPORTS_KEY, []),
            grievances: readJSON(GRIEVANCES_KEY, []),
            uploadDeclaration: readJSON(SGI_KEY, null),
        };
        const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dekho-my-data-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
    };
    return <div className="dk-edit">
        <ScreenHead title={pick(lang, { hi: 'मेरा डेटा डाउनलोड करें', en: 'Download my data' })} onBack={onBack} lang={lang} onLang={onLang} />
        <div className="dk-edit-body">
            <p className="dk-legal-line">{pick(lang, {
                hi: 'अपनी जानकारी की कॉपी मँगाएँ। इसमें आपका प्रोफ़ाइल, आपके वीडियो की लिस्ट, लाइक, सर्च और देखी हुई वीडियो की लिस्ट होगी। कॉपी तैयार होने में 7 दिन तक लग सकते हैं।',
                en: 'Request a copy of your information. It will include your profile, a list of your videos, your likes, searches and watch history. It can take up to 7 days.',
            })}</p>
            <p className="dk-note">{pick(lang, {
                hi: 'इस प्रीव्यू में सारा डेटा आपके फ़ोन में ही है, इसलिए कॉपी तुरंत बन जाती है।',
                en: 'In this preview all the data is already on your phone, so the copy is ready at once.',
            })}</p>
            {req && <div className="dk-set-info">
                <InfoRow title={pick(lang, { hi: 'स्थिति', en: 'Status' })} value={<span className="dk-ok">{pick(lang, { hi: 'तैयार है', en: 'Ready' })}</span>} />
                <InfoRow title={pick(lang, { hi: 'माँगा गया', en: 'Requested' })} value={req.requestedAt} />
                <InfoRow title={pick(lang, { hi: 'लिंक खत्म', en: 'Expires' })} value={req.expiresAt} />
            </div>}
            <div className="dk-row-btns">
                <button type="button" className="dk-btn-ghost is-wide" onClick={request}>{pick(lang, { hi: 'कॉपी मँगाएँ', en: 'Request a copy' })}</button>
                {req && <button type="button" className="dk-btn-primary is-wide" onClick={download}>{pick(lang, { hi: 'डाउनलोड करें', en: 'Download' })}</button>}
            </div>
        </div>
    </div>;
}

/* ---------- blocked channels ---------- */

export type BlockRecord = { id: string; name: string; at: string };

export function BlockedScreen({ lang, onLang, onBack, onChange, avatarFor }: { lang: Lang; onLang: (l: Lang) => void; onBack: () => void; onChange: () => void; avatarFor?: (id: string) => { initials: string; g1: string; g2: string; avatar?: string } | null }) {
    const [rows, setRows] = useState<BlockRecord[]>(readJSON<BlockRecord[]>(BLOCKS_KEY, []));
    const unblock = (id: string) => {
        const next = rows.filter((r) => r.id !== id);
        writeJSON(BLOCKS_KEY, next);
        setRows(next);
        onChange();
    };
    return <div className="dk-edit">
        <ScreenHead title={pick(lang, { hi: 'ब्लॉक किए चैनल', en: 'Blocked channels' })} onBack={onBack} lang={lang} onLang={onLang} />
        <div className="dk-edit-body">
            {rows.length === 0
                ? <p className="dk-empty-body">{pick(lang, { hi: 'अभी आपने किसी चैनल को ब्लॉक नहीं किया।', en: 'You have not blocked any channel.' })}</p>
                : <div className="dk-action-list">
                    {rows.map((r) => <div key={r.id} className="dk-block-row">
                        {(() => { const c = avatarFor ? avatarFor(r.id) : null; return c
                            ? <span className="dk-avatar" style={{ width: 36, height: 36, fontSize: 13, ...(c.avatar
                                ? { backgroundImage: `url(${c.avatar})`, backgroundSize: 'cover', backgroundPosition: 'center', color: 'transparent' }
                                : { backgroundImage: `linear-gradient(135deg, ${c.g1}, ${c.g2})`, color: '#fff' }) }} aria-hidden="true">{c.avatar ? '' : c.initials}</span>
                            : null; })()}
                        <span className="dk-block-lines">
                            <span className="dk-block-name">{r.name}</span>
                            <span className="dk-block-at">{r.at}</span>
                        </span>
                        <button type="button" className="dk-btn-ghost dk-btn-sm" onClick={() => unblock(r.id)}>{pick(lang, { hi: 'हटाओ', en: 'Unblock' })}</button>
                    </div>)}
                </div>}
            <p className="dk-note dk-mt">{pick(lang, { hi: 'ब्लॉक किए चैनल के वीडियो Home, Shorts, Subscribed और सर्च में नहीं दिखेंगे।', en: 'Videos from blocked channels are hidden from Home, Shorts, Subscribed and search.' })}</p>
        </div>
    </div>;
}

/* ---------- delete account ---------- */

export function DeleteScreen({ lang, onLang, onBack, onDeleted }: { lang: Lang; onLang: (l: Lang) => void; onBack: () => void; onDeleted: () => void }) {
    const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
    const [agree, setAgree] = useState(false);
    const [reason, setReason] = useState('');
    const reasons: { id: string; hi: string; en: string }[] = [
        { id: 'no-need', hi: 'ज़रूरत नहीं रही', en: 'No longer needed' },
        { id: 'privacy', hi: 'प्राइवेसी की वजह से', en: 'Privacy' },
        { id: 'other-account', hi: 'दूसरा खाता है', en: 'I have another account' },
        { id: 'other', hi: 'कुछ और', en: 'Something else' },
    ];
    const finish = () => {
        // Nothing is written about the deletion itself: no timestamp, no reason,
        // no record that this person was ever here. The account goes, and with it
        // the last trace of it.
        // Wipe the whole account, files included. The screen says what is kept.
        void wipeAccount().then(() => { setStep(4); onDeleted(); });
    };
    return <div className="dk-edit">
        <ScreenHead title={pick(lang, { hi: 'खाता डिलीट करें', en: 'Delete account' })} onBack={onBack} lang={lang} onLang={onLang} />
        <div className="dk-edit-body">
            {step === 1 && <>
                <p className="dk-legal-line">{pick(lang, {
                    hi: 'यह हमेशा के लिए होगा। इस फ़ोन से आपके वीडियो और उनकी फ़ाइलें, प्रोफ़ाइल, लाइक, कमेंट, पोस्ट और सारी लिस्ट हट जाएँगी। आपका नाम और नंबर भी हट जाएगा। सिर्फ़ शिकायत और रिपोर्ट के रिकॉर्ड, जो कानून के हिसाब से रखने पड़ते हैं, और आपकी भाषा और थीम की सेटिंग इसी फ़ोन पर रह जाते हैं। यह वापस नहीं होगा।',
                    en: 'This is permanent. Your videos and their files, your profile, likes, comments, posts and every list are removed from this phone. Your name and number go too. Only complaint and report records, which the law requires, and your language and theme settings stay on this phone. This cannot be undone.',
                })}</p>
                <div className="dk-keep">
                    <p className="dk-keep-h">{pick(lang, { hi: 'क्या हम रखते हैं', en: 'What we keep' })}</p>
                    <ul className="dk-bullets">
                        <li>{pick(lang, { hi: 'शिकायत और रिपोर्ट के रिकॉर्ड — कानून के हिसाब से', en: 'Complaint and report records, because the law requires them' })}</li>
                        <li>{pick(lang, { hi: 'आपकी भाषा और थीम की सेटिंग, ताकि ऐप वैसा ही खुले जैसा आपने सेट किया है', en: 'Your language and theme settings, so the app opens the way you set it' })}</li>
                        <li>{pick(lang, { hi: 'बाकी सब कुछ — वीडियो, फ़ाइलें, लाइक, कमेंट, पोस्ट और लिस्ट — इसी फ़ोन से तुरंत हट जाता है', en: 'Everything else, including your videos and their files, likes, comments, posts and lists, is removed from this phone straight away' })}</li>
                    </ul>
                </div>
                <label className="dk-check">
                    <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                    <span>{pick(lang, { hi: 'मैं समझ गया/गई, मेरा खाता हमेशा के लिए डिलीट करें।', en: 'I understand, permanently delete my account.' })}</span>
                </label>
                <div className="dk-row-btns">
                    <button type="button" className="dk-btn-ghost is-wide" onClick={onBack}>{pick(lang, { hi: 'रहने दें', en: 'Keep my account' })}</button>
                    <button type="button" className="dk-btn-danger is-wide" disabled={!agree} onClick={() => setStep(2)}>{pick(lang, { hi: 'खाता डिलीट करें', en: 'Delete account' })}</button>
                </div>
            </>}
            {step === 2 && <>
                <p className="dk-field-label">{pick(lang, { hi: 'क्यों डिलीट कर रहे हैं? (ज़रूरी नहीं)', en: 'Why are you leaving? (optional)' })}</p>
                <div className="dk-choice-list">
                    {reasons.map((r) => <button key={r.id} type="button" className={`dk-choice${reason === r.id ? ' is-on' : ''}`} onClick={() => setReason(r.id)}>{lang === 'hi' ? r.hi : r.en}</button>)}
                </div>
                <div className="dk-row-btns">
                    <button type="button" className="dk-btn-ghost is-wide" onClick={() => setStep(1)}>{pick(lang, { hi: 'पीछे', en: 'Back' })}</button>
                    <button type="button" className="dk-btn-danger is-wide" onClick={finish}>{pick(lang, { hi: 'डिलीट करें', en: 'Delete' })}</button>
                </div>
            </>}
            {step === 4 && <>
                <p className="dk-legal-line">{pick(lang, {
                    hi: 'आपका खाता डिलीट हो गया। आपके वीडियो और प्रोफ़ाइल अब किसी को नहीं दिखेंगे। हमारे पास जो जानकारी कानून के हिसाब से रखनी है, वो अलग रखी जाती है।',
                    en: 'Your account is deleted. Your videos and profile are no longer visible to anyone. Information we must keep by law is kept separately.',
                })}</p>
                <p className="dk-note">{pick(lang, { hi: 'कुछ और चाहिए तो शिकायत भेजें।', en: 'If you need anything else, file a grievance.' })}</p>
                <button type="button" className="dk-btn-primary is-wide" onClick={onBack}>{pick(lang, { hi: 'ठीक है', en: 'Done' })}</button>
            </>}
        </div>
    </div>;
}

/* ---------- report flow ---------- */

export type ReportReason = { code: string; hi: string; en: string; slaHi: string; slaEn: string };

export const REPORT_REASONS: ReportReason[] = [
    { code: 'CSAM', hi: 'बच्चों से जुड़ी यौन सामग्री', en: 'Child sexual abuse material', slaHi: '24 घंटे', slaEn: '24 hours' },
    { code: 'NCII', hi: 'किसी की निजी तस्वीर या वीडियो, बिना अनुमति', en: "Someone's private images or video, without consent", slaHi: '24 घंटे', slaEn: '24 hours' },
    { code: 'SEXUAL', hi: 'अश्लील या यौन सामग्री', en: 'Obscene or sexual content', slaHi: '24 घंटे', slaEn: '24 hours' },
    { code: 'IMPERSONATION', hi: 'किसी और का रूप धरना या नकली वीडियो (डीपफेक)', en: 'Impersonation or a fake video (deepfake)', slaHi: '24 घंटे', slaEn: '24 hours' },
    { code: 'HARASSMENT', hi: 'धमकी, गाली-गलौज या परेशान करना', en: 'Threats, abuse or harassment', slaHi: '36 घंटे', slaEn: '36 hours' },
    { code: 'HATE', hi: 'धर्म, जाति या लिंग के नाम पर नफ़रत', en: 'Hate based on religion, caste or gender', slaHi: '36 घंटे', slaEn: '36 hours' },
    { code: 'VIOLENCE', hi: 'हिंसा या डरावना कंटेंट', en: 'Violence or graphic content', slaHi: '36 घंटे', slaEn: '36 hours' },
    { code: 'MISINFO', hi: 'झूठी या भ्रामक जानकारी', en: 'False or misleading information', slaHi: '36 घंटे', slaEn: '36 hours' },
    { code: 'SPAM', hi: 'स्पैम या धोखाधड़ी', en: 'Spam or a scam', slaHi: '36 घंटे', slaEn: '36 hours' },
    { code: 'COPYRIGHT', hi: 'मेरा कॉपीराइट तोड़ा गया है', en: 'My copyright was infringed', slaHi: '36 घंटे', slaEn: '36 hours' },
    { code: 'OTHER', hi: 'कुछ और', en: 'Something else', slaHi: '7 दिन', slaEn: '7 days' },
];

export function ReportScreen({ lang, onLang, onBack, target }: { lang: Lang; onLang: (l: Lang) => void; onBack: () => void; target: { type: 'video' | 'channel'; id: string; title: string } }) {
    const [code, setCode] = useState('');
    const [details, setDetails] = useState('');
    const [error, setError] = useState('');
    const [ticket, setTicket] = useState('');
    const chosen = REPORT_REASONS.find((r) => r.code === code);
    const submit = () => {
        if (!code) { setError(pick(lang, { hi: 'वजह चुनिए', en: 'Choose a reason' })); return; }
        const id = ticketId('DKN-R');
        const rows = readJSON<any[]>(REPORTS_KEY, []);
        rows.push({ ticket_id: id, target_type: target.type, target_id: target.id, target_title: target.title, reason_code: code, details, created_at: istNow(), sla_due: code === 'OTHER' ? '7d' : ['CSAM', 'NCII', 'SEXUAL', 'IMPERSONATION'].includes(code) ? '24h' : '36h', status: 'open' });
        writeJSON(REPORTS_KEY, rows);
        setTicket(id);
    };
    return <div className="dk-edit">
        <ScreenHead title={pick(lang, { hi: 'रिपोर्ट करें', en: 'Report' })} onBack={onBack} lang={lang} onLang={onLang} />
        <div className="dk-edit-body">
            {ticket ? <div className="dk-done">
                <span className="dk-done-mark" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M4.8 12.6l4.9 4.9L19.4 6.8" /></svg></span>
                {/* Same rule as the grievance confirmation: no promise of a reply
                    while nothing can leave the phone. */}
                <p className="dk-done-title">{GRIEVANCE_EMAIL
                    ? (lang === 'hi'
                        ? `रिपोर्ट मिल गई। आपका नंबर: ${ticket}। हम 24 घंटे में जवाब देंगे और ${chosen?.slaHi ?? ''} में कार्रवाई करेंगे।`
                        : `Report received. Your reference: ${ticket}. We will acknowledge within 24 hours and act within ${chosen?.slaEn ?? ''}.`)
                    : (lang === 'hi'
                        ? `रिपोर्ट इस फ़ोन पर सेव हो गई। नंबर: ${ticket}। अभी यह कहीं भेजी नहीं गई है: ग्रीवांस ईमेल चालू होते ही यह उसी पते पर भेजी जाएगी। तब तक किसी का जवाब नहीं आ सकता।`
                        : `Report saved on this phone. Reference: ${ticket}. It has not been sent anywhere yet: it will go to the grievance email as soon as that address is live. Until then no one can reply.`)}</p>
                <button type="button" className="dk-btn-ghost is-wide" onClick={onBack}>{pick(lang, { hi: 'वापस जाएँ', en: 'Back' })}</button>
            </div> : <>
                <p className="dk-edit-intro">{target.title}</p>
                <div className="dk-choice-list">
                    {REPORT_REASONS.map((r) => <button key={r.code} type="button" className={`dk-choice dk-choice-row${code === r.code ? ' is-on' : ''}`} onClick={() => { setCode(r.code); setError(''); }}>
                        <span className="dk-choice-dot" aria-hidden="true" />
                        <span className="dk-choice-text">{lang === 'hi' ? r.hi : r.en}</span>
                    </button>)}
                </div>
                <label className="dk-field dk-mt"><span className="dk-field-label">{pick(lang, { hi: 'क्या हुआ, थोड़े शब्दों में बताइए (ज़रूरी नहीं)', en: 'Tell us briefly what is wrong (optional)' })}<span className="dk-field-counter">{details.length}/500</span></span>
                    <textarea className="dk-input dk-textarea" rows={3} maxLength={500} value={details} onChange={(e) => setDetails(e.target.value)} />
                </label>
                {error && <p className="dk-field-error">{error}</p>}
                <button type="button" className="dk-btn-primary is-wide dk-mt" onClick={submit}>{pick(lang, { hi: 'रिपोर्ट भेजें', en: 'Send report' })}</button>
                <p className="dk-note">{GRIEVANCE_EMAIL
                    ? pick(lang, { hi: 'जवाब 24 घंटे में, कार्रवाई ऊपर लिखे समय में।', en: 'Reply within 24 hours, action within the time shown above.' })
                    : pick(lang, { hi: 'अभी रिपोर्ट फ़ोन पर सेव होती है; ग्रीवांस ईमेल चालू होते ही वहीं भेजी जाएगी।', en: 'For now a report is saved on your phone; it will be sent to the grievance email once that address is live.' })}</p>
            </>}
        </div>
    </div>;
}

/* ---------- upload declaration ---------- */

type SgiState = { declared: 'yes' | 'no' | ''; at: string };

export function readSgi(): SgiState {
    return readJSON<SgiState>(SGI_KEY, { declared: '', at: '' });
}

export function UploadScreen({ lang, onLang, onBack, underage }: { lang: Lang; onLang: (l: Lang) => void; onBack: () => void; underage: boolean }) {
    const [state, setState] = useState<SgiState>(readSgi());
    const save = (declared: 'yes' | 'no') => {
        const next = { declared, at: istNow() };
        setState(next);
        writeJSON(SGI_KEY, next);
    };
    return <div className="dk-edit">
        <ScreenHead title={pick(lang, { hi: 'वीडियो अपलोड', en: 'Upload video' })} onBack={onBack} lang={lang} onLang={onLang} />
        <div className="dk-edit-body">
            {underage ? <p className="dk-legal-line">{pick(lang, {
                hi: '18 साल से कम उम्र में अपलोड नहीं किया जा सकता। बिना खाते के वीडियो देख सकते हैं।',
                en: 'Uploading is not available under 18. You can still watch videos without an account.',
            })}</p> : <>
                <div className="dk-warn">
                    <p className="dk-warn-title">{pick(lang, { hi: 'पहले ये पढ़िए', en: 'Read this first' })}</p>
                    <p className="dk-warn-text">{pick(lang, {
                        hi: 'AI से ऐसी वीडियो बनाना या अपलोड करना मना है जिसमें किसी की नकल की गई हो, किसी की निजी तस्वीरें हों, बच्चों से जुड़ी यौन सामग्री हो, झूठी खबर या नकली दस्तावेज़ हों। ऐसा करने पर वीडियो हटेगा, खाता बंद होगा, और कानूनी कार्रवाई भी हो सकती है (IT Act, BNS 2023, POCSO Act 2012)।',
                        en: 'It is not allowed to create or upload AI video that impersonates someone, shows anyone\'s private images, shows child sexual abuse material, fakes a news event or fakes a document. Doing so can get the video removed, the account suspended, and can lead to legal action under the IT Act, BNS 2023 and the POCSO Act 2012.',
                    })}</p>
                </div>
                <p className="dk-field-label dk-mt">{pick(lang, { hi: 'क्या ये वीडियो AI से बनी है?', en: 'Is this video AI-generated?' })}<span className="dk-req"> *</span></p>
                <div className="dk-segmented">
                    <button type="button" className={`dk-seg${state.declared === 'yes' ? ' is-on' : ''}`} onClick={() => save('yes')}>{pick(lang, { hi: 'हाँ', en: 'Yes' })}</button>
                    <button type="button" className={`dk-seg${state.declared === 'no' ? ' is-on' : ''}`} onClick={() => save('no')}>{pick(lang, { hi: 'नहीं', en: 'No' })}</button>
                </div>
                <p className="dk-field-hint">{pick(lang, {
                    hi: 'अगर वीडियो में कोई असली इंसान या असली घटना AI से बनाई या बदली गई है, तो "हाँ" चुनें। इससे वीडियो पर AI का लेबल लग जाएगा।',
                    en: 'Choose Yes if a real person or a real event in this video was created or changed using AI. The video will carry an AI label.',
                })}</p>
                {state.declared && <div className="dk-set-info dk-mt">
                    <InfoRow title={pick(lang, { hi: 'आपकी घोषणा', en: 'Your declaration' })} value={state.declared === 'yes' ? pick(lang, { hi: 'AI से बनी', en: 'AI-generated' }) : pick(lang, { hi: 'AI से नहीं', en: 'Not AI-generated' })} />
                    <InfoRow title={pick(lang, { hi: 'सेव हुआ', en: 'Saved' })} value={state.at} />
                    <InfoRow title={pick(lang, { hi: 'लेबल', en: 'Label' })} value={state.declared === 'yes' ? pick(lang, { hi: 'वीडियो पर लगेगा, हटाया नहीं जा सकता', en: 'Shown on the video, cannot be removed' }) : pick(lang, { hi: 'नहीं लगेगा', en: 'Not shown' })} />
                </div>}
                <p className="dk-note dk-mt">{pick(lang, { hi: 'असली वीडियो फ़ाइल अपलोड करना होस्टिंग के साथ आएगा। यहाँ सिर्फ़ घोषणा सेव होती है।', en: 'Uploading the real file comes with hosting. Only the declaration is saved here.' })}</p>
            </>}
        </div>
    </div>;
}
