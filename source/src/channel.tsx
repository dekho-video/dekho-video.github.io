import React, { useRef, useState } from 'react';
import { t, type Lang } from './i18n';

export type ChannelProfile = {
    name: string;
    handle: string;
    description: string;
    email: string;
    country: string;
    language: string;
    category: string;
    website: string;
    instagram: string;
    madeForKids: '' | 'yes' | 'no';
    avatar: string;
    banner: string;
};

export const CHANNEL_KEY = 'dekho.channel.v1';

export const EMPTY_CHANNEL: ChannelProfile = {
    name: '', handle: '', description: '', email: '',
    country: 'India', language: 'Hindi', category: '',
    website: '', instagram: '', madeForKids: '', avatar: '', banner: '',
};

const COUNTRIES = ['India', 'Nepal', 'United States', 'United Kingdom', 'Canada', 'Australia', 'UAE', 'Singapore', 'Germany', 'Other'];
const LANGUAGES = ['Hindi', 'English', 'Hinglish', 'Marathi', 'Tamil', 'Telugu', 'Bengali', 'Punjabi', 'Gujarati', 'Other'];
const CATEGORIES = ['Tech', 'Education', 'Music', 'Gaming', 'Vlogs', 'Comedy', 'News', 'Food', 'Fitness', 'Other'];

type Errors = Partial<Record<keyof ChannelProfile, string>>;

export function validateChannel(c: ChannelProfile): Errors {
    const e: Errors = {};
    const name = c.name.trim();
    if (name.length < 3) e.name = 'Enter a name of at least 3 letters';
    else if (name.length > 50) e.name = 'No more than 50 letters';

    const handle = c.handle.trim().toLowerCase();
    if (handle.length < 3) e.handle = 'Handle must be at least 3 characters';
    else if (handle.length > 30) e.handle = 'No more than 30 characters';
    else if (!/^[a-z0-9][a-z0-9._]*[a-z0-9]$/.test(handle)) e.handle = 'Only a-z, 0-9, dot and underscore';

    if (c.description.length > 1000) e.description = 'No more than 1000 letters';

    const email = c.email.trim();
    if (!email) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email)) e.email = 'That email does not look right';

    if (!c.category) e.category = 'Choose a category';
    if (!c.madeForKids) e.madeForKids = 'This one is required';

    if (c.website.trim() && !/^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(c.website.trim())) e.website = 'Start with https://';
    if (c.instagram.trim() && !/^[a-zA-Z0-9._]{1,30}$/.test(c.instagram.trim())) e.instagram = 'Only letters, numbers, dot and underscore';

    return e;
}

function readImage(file: File, w: number, h: number): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                if (!ctx) { reject(new Error('no canvas')); return; }
                const scale = Math.max(w / img.width, h / img.height);
                const dw = img.width * scale;
                const dh = img.height * scale;
                ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
                resolve(canvas.toDataURL('image/jpeg', 0.78));
            };
            img.onerror = () => reject(new Error('bad image'));
            img.src = String(reader.result);
        };
        reader.onerror = () => reject(new Error('read failed'));
        reader.readAsDataURL(file);
    });
}

function isGradient(value: string) {
    return value.startsWith('linear-gradient');
}

function CameraIcon({ size = 22 }: { size?: number }) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3.5 8.5h2.6l1.3-2h6.2l1.3 2h2.6a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-14A1.5 1.5 0 0 1 2 17v-7a1.5 1.5 0 0 1 1.5-1.5Z" />
        <circle cx="12" cy="13.2" r="3.1" />
    </svg>;
}

function Field(props: { label: string; hint?: string; error?: string; required?: boolean; counter?: string; children: React.ReactNode }) {
    return <label className={`dk-field${props.error ? ' has-error' : ''}`}>
        <span className="dk-field-label">{props.label}{props.required && <span className="dk-req"> *</span>}{props.counter && <span className="dk-field-counter">{props.counter}</span>}</span>
        {props.children}
        {props.error ? <span className="dk-field-error">{props.error}</span> : props.hint ? <span className="dk-field-hint">{props.hint}</span> : null}
    </label>;
}

export function ChannelScreen({ profile, creating, onSave, onCancel, lang, showSnack }: {
    profile: ChannelProfile;
    creating: boolean;
    lang: Lang;
    onSave: (next: ChannelProfile) => void;
    onCancel: () => void;
    showSnack: (msg: string) => void;
}) {
    const [draft, setDraft] = useState<ChannelProfile>(profile);
    const [errors, setErrors] = useState<Errors>({});
    const avatarInput = useRef<HTMLInputElement>(null);
    const bannerInput = useRef<HTMLInputElement>(null);

    const set = <K extends keyof ChannelProfile>(key: K, value: ChannelProfile[K]) => {
        setDraft((d) => ({ ...d, [key]: value }));
        setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
    };

    const submit = () => {
        const raw = validateChannel(draft);
        const found: Errors = {};
        (Object.keys(raw) as (keyof ChannelProfile)[]).forEach((k) => { const v = raw[k]; if (v) found[k] = t(lang, v); });
        // Editing an existing channel shows only name, handle, about, photo and
        // banner, so the fields it does not show cannot block a save.
        if (!creating) {
            (['email', 'country', 'language', 'category', 'website', 'instagram', 'madeForKids'] as (keyof ChannelProfile)[]).forEach((k) => { delete found[k]; });
        }
        const keys = Object.keys(found) as (keyof ChannelProfile)[];
        if (keys.length) {
            setErrors(found);
            showSnack(t(lang, 'Some fields need fixing'));
            const first = document.querySelector<HTMLElement>('.dk-field.has-error');
            if (first) first.scrollIntoView({ block: 'center', behavior: 'smooth' });
            return;
        }
        onSave({
            ...draft,
            name: draft.name.trim(),
            handle: draft.handle.trim().toLowerCase(),
            email: draft.email.trim(),
            description: draft.description.trim(),
            website: draft.website.trim(),
            instagram: draft.instagram.trim().replace(/^@/, ''),
        });
    };

    const pickImage = async (file: File | undefined, kind: 'avatar' | 'banner') => {
        if (!file) return;
        try {
            const data = kind === 'avatar' ? await readImage(file, 320, 320) : await readImage(file, 1280, 720);
            if (data.length > 900000) {
                showSnack(t(lang, 'Photo is too large, pick a smaller one'));
                return;
            }
            set(kind, data);
        } catch (err) {
            showSnack(t(lang, 'That photo could not be read'));
        }
    };

    const avatarStyle = draft.avatar
        ? (isGradient(draft.avatar) ? { background: draft.avatar } : { backgroundImage: `url(${draft.avatar})`, backgroundSize: 'cover', backgroundPosition: 'center' })
        : {};
    const bannerStyle = draft.banner
        ? (isGradient(draft.banner) ? { background: draft.banner } : { backgroundImage: `url(${draft.banner})`, backgroundSize: 'cover', backgroundPosition: 'center' })
        : {};

    return <div className="dk-edit">
        <div className="dk-edit-top">
            <button type="button" className="dk-edit-back" onClick={onCancel} aria-label={t(lang, 'Back')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 5.5L8 12l6.5 6.5" /></svg>
            </button>
            <span className="dk-edit-title">{creating ? t(lang, 'Create your channel ') : t(lang, 'Channel settings')}</span>
            <span className="dk-edit-spacer" />
        </div>

        <div className="dk-edit-body">
            <p className="dk-edit-intro">{creating
                ? t(lang, 'You fill this in once. This name, handle and photo is how your channel appears to everyone.')
                : t(lang, 'Whatever you change shows on your channel. It all stays saved on this phone.')}</p>

            <button
                type="button"
                className={`dk-media dk-media-banner${draft.banner ? ' is-set' : ''}`}
                style={bannerStyle}
                aria-label={draft.banner ? t(lang, 'Change banner') : t(lang, 'Add banner')}
                onClick={() => bannerInput.current?.click()}
            >
                {draft.banner
                    ? <span className="dk-media-chip"><CameraIcon size={14} />{t(lang, 'Change')}</span>
                    : <span className="dk-media-empty"><CameraIcon size={24} /><span className="dk-media-label">{t(lang, 'Add banner')}</span></span>}
            </button>
            <input ref={bannerInput} type="file" accept="image/*" hidden onChange={(e) => { pickImage(e.target.files?.[0], 'banner'); e.target.value = ''; }} />

            <div className="dk-avatar-row">
                <button
                    type="button"
                    className="dk-avatar-pick"
                    aria-label={draft.avatar ? t(lang, 'Change photo') : t(lang, 'Add photo')}
                    onClick={() => avatarInput.current?.click()}
                >
                    <span className="dk-avatar-wrap">
                        <span className={`dk-avatar-circle${draft.avatar ? ' is-set' : ''}`} style={avatarStyle}>
                            {!draft.avatar && <CameraIcon size={22} />}
                        </span>
                        {draft.avatar && <span className="dk-media-badge"><CameraIcon size={13} /></span>}
                    </span>
                    <span className="dk-avatar-label">{draft.avatar ? t(lang, 'Change photo') : t(lang, 'Add photo')}</span>
                </button>
                <input ref={avatarInput} type="file" accept="image/*" hidden onChange={(e) => { pickImage(e.target.files?.[0], 'avatar'); e.target.value = ''; }} />
            </div>

            <div className="dk-edit-group">
                <Field label={t(lang, 'Channel name')} required error={errors.name} hint={t(lang, 'The name everyone will see')} counter={`${draft.name.length}/50`}>
                    <input className="dk-input" value={draft.name} maxLength={50} placeholder="Jaise Unbox Karan" onChange={(e) => set('name', e.target.value)} />
                </Field>

                <Field label={t(lang, 'Handle')} required error={errors.handle} hint={t(lang, 'Your @ name, like @unboxkaran')}>
                    <div className="dk-input-prefix">
                        <span>@</span>
                        <input className="dk-input" value={draft.handle} maxLength={30} placeholder="unboxkaran" autoCapitalize="none" autoCorrect="off" spellCheck={false} onChange={(e) => set('handle', e.target.value.toLowerCase())} />
                    </div>
                </Field>

                <Field label={t(lang, 'Description')} error={errors.description} hint={t(lang, 'What your videos are about')} counter={`${draft.description.length}/1000`}>
                    <textarea className="dk-input dk-textarea" value={draft.description} maxLength={1000} rows={4} placeholder={t(lang, 'I make tech videos, phone reviews and tips.')} onChange={(e) => set('description', e.target.value)} />
                </Field>

                {creating && <Field label={t(lang, 'Contact email')} required error={errors.email} hint={t(lang, 'For business only, not shown publicly')}>
                    <input className="dk-input" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={draft.email} placeholder="you@gmail.com" onChange={(e) => set('email', e.target.value)} />
                </Field>}

                {creating && <div className="dk-field-row">
                    <Field label={t(lang, 'Country')} required>
                        <select className="dk-input dk-select" value={draft.country} onChange={(e) => set('country', e.target.value)}>
                            {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </Field>
                    <Field label={t(lang, 'Language')} required>
                        <select className="dk-input dk-select" value={draft.language} onChange={(e) => set('language', e.target.value)}>
                            {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
                        </select>
                    </Field>
                </div>}

                {creating && <Field label={t(lang, 'Category')} required error={errors.category}>
                    <select className="dk-input dk-select" value={draft.category} onChange={(e) => set('category', e.target.value)}>
                        <option value="">{t(lang, 'Choose a category')}</option>
                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                </Field>}

                {creating && <Field label={t(lang, 'Website')} error={errors.website} hint={t(lang, 'Optional')}>
                    <input className="dk-input" inputMode="url" autoCapitalize="none" value={draft.website} placeholder="https://example.com" onChange={(e) => set('website', e.target.value)} />
                </Field>}

                {creating && <Field label={t(lang, 'Instagram')} error={errors.instagram} hint={t(lang, 'Optional, username only')}>
                    <div className="dk-input-prefix">
                        <span>@</span>
                        <input className="dk-input" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={draft.instagram} placeholder="unboxkaran" onChange={(e) => set('instagram', e.target.value)} />
                    </div>
                </Field>}

                {creating && <div className={`dk-field${errors.madeForKids ? ' has-error' : ''}`}>
                    <span className="dk-field-label">{t(lang, 'Is this channel for children?')}<span className="dk-req"> *</span></span>
                    <div className="dk-segmented">
                        <button type="button" className={`dk-seg${draft.madeForKids === 'no' ? ' is-on' : ''}`} onClick={() => set('madeForKids', 'no')}>{t(lang, 'No')}</button>
                        <button type="button" className={`dk-seg${draft.madeForKids === 'yes' ? ' is-on' : ''}`} onClick={() => set('madeForKids', 'yes')}>{t(lang, 'Yes')}</button>
                    </div>
                    {errors.madeForKids ? <span className="dk-field-error">{errors.madeForKids}</span> : <span className="dk-field-hint">{t(lang, 'YouTube asks this too, and it can be changed later')}</span>}
                </div>}
            </div>
        </div>

        <div className="dk-edit-foot">
            <button type="button" className="dk-btn-ghost is-wide" onClick={onCancel}>Cancel</button>
            <button type="button" className="dk-btn-primary is-wide" onClick={submit}>{creating ? t(lang, 'Create channel') : t(lang, 'Save changes')}</button>
        </div>
    </div>;
}
