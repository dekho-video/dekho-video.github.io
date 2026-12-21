import React, { useRef, useState } from 'react';
import { t, type Lang } from './i18n';
import { addRecord, idbAvailable, newId, probeVideo, putFile, readInChunks, type UploadRecord, type Visibility } from './uploads';

const CATS = ['Tech', 'Study', 'Music', 'Gaming', 'Vlogs'];
const MAX_BYTES = 200 * 1024 * 1024;

type Step = 'pick' | 'details' | 'uploading' | 'done';

function BackArrow() {
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 5.5L8 12l6.5 6.5" /></svg>;
}

function fmtSize(bytes: number): string {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${bytes} B`;
}

function fmtDur(sec: number): string {
    const s = Math.max(0, Math.round(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${m}:${pad(r)}`;
}

export function UploadScreen({ lang, onLang, onBack, onUploaded, channelName }: {
    lang: Lang;
    onLang: (l: Lang) => void;
    onBack: () => void;
    onUploaded: (rec: UploadRecord) => void;
    channelName: string;
}) {
    const [step, setStep] = useState<Step>('pick');
    const [file, setFile] = useState<File | null>(null);
    const [probe, setProbe] = useState<{ duration: number; thumb: string } | null>(null);
    const [thumb, setThumb] = useState('');
    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    const [category, setCategory] = useState(CATS[0]);
    const [visibility, setVisibility] = useState<Visibility>('public');
    const [vidLang, setVidLang] = useState<'hi' | 'en'>('hi');
    const [error, setError] = useState('');
    const [progress, setProgress] = useState(0);
    const [done, setDone] = useState<UploadRecord | null>(null);
    const [reading, setReading] = useState(false);
    const cancelled = useRef(false);
    const fileInput = useRef<HTMLInputElement>(null);
    const thumbInput = useRef<HTMLInputElement>(null);

    const pickFile = async (f: File | null) => {
        setError('');
        if (!f) return;
        if (!f.type.startsWith('video/')) { setError(t(lang, 'That file is not a video. Pick an MP4, WebM or MOV file.')); return; }
        if (f.size > MAX_BYTES) { setError(t(lang, 'That file is larger than 200 MB. Pick a smaller one.')); return; }
        setFile(f);
        setReading(true);
        const info = await probeVideo(f);
        setProbe({ duration: info.duration, thumb: info.thumb });
        setThumb(info.thumb);
        setReading(false);
        setStep('details');
    };

    const pickThumb = (f: File | null) => {
        if (!f) return;
        if (!f.type.startsWith('image/')) { setError(t(lang, 'Pick an image for the thumbnail.')); return; }
        const reader = new FileReader();
        reader.onload = () => setThumb(String(reader.result || ''));
        reader.onerror = () => setError(t(lang, 'That image could not be read.'));
        reader.readAsDataURL(f);
    };

    const dirty = step === 'details' && (title.trim().length > 0 || desc.trim().length > 0);

    const leave = () => {
        if (dirty && !window.confirm(t(lang, 'Leave without uploading? Your details will be lost.'))) return;
        onBack();
    };

    const startUpload = async () => {
        if (!file) return;
        if (!title.trim()) { setError(t(lang, 'Add a title before uploading.')); return; }
        if (!idbAvailable()) { setError(t(lang, 'This browser cannot store the video file, so the upload cannot be saved.')); return; }
        setError('');
        setStep('uploading');
        setProgress(0);
        cancelled.current = false;
        const blob = await readInChunks(file, (loaded, total) => setProgress(total ? loaded / total : 0), () => cancelled.current);
        if (!blob) { setStep('details'); setProgress(0); return; }
        const rec: UploadRecord = {
            id: newId(),
            title: title.trim().slice(0, 100),
            description: desc.trim(),
            category,
            visibility,
            lang: vidLang,
            duration: probe?.duration || 0,
            size: file.size,
            mime: file.type,
            createdAt: Date.now(),
            thumb: thumb || probe?.thumb || '',
            channel: 'unbox',
        };
        try {
            await putFile(rec.id, blob);
            addRecord(rec);
            setDone(rec);
            setStep('done');
            onUploaded(rec);
        } catch (e) {
            setError(t(lang, 'The video could not be saved on this phone. Try again with a smaller file.'));
            setStep('details');
        }
    };

    const cancelUpload = () => {
        cancelled.current = true;
        setProgress(0);
        setStep('details');
    };

    return <div className="dk-edit dk-upload">
        <div className="dk-edit-top">
            <button type="button" className="dk-edit-back" onClick={leave} aria-label={t(lang, 'Back')}><BackArrow /></button>
            <span className="dk-edit-title">{t(lang, 'Upload video')}</span>
            <div className="dk-lang" role="group" aria-label={t(lang, 'Language')}>
                <button type="button" className={`dk-lang-btn${lang === 'hi' ? ' is-on' : ''}`} aria-pressed={lang === 'hi'} onClick={() => onLang('hi')}>हिंदी</button>
                <button type="button" className={`dk-lang-btn${lang === 'en' ? ' is-on' : ''}`} aria-pressed={lang === 'en'} onClick={() => onLang('en')}>EN</button>
            </div>
        </div>
        <div className="dk-edit-body">
            {step === 'pick' && <>
                <p className="dk-upload-lead">{t(lang, 'Pick a video from this phone. It stays on this device until real hosting is switched on.')}</p>
                <input ref={fileInput} type="file" accept="video/*" className="dk-hidden-input" onChange={(e) => pickFile(e.target.files?.[0] ?? null)} />
                <button type="button" className="dk-dropzone" onClick={() => fileInput.current?.click()}>
                    <span className="dk-dropzone-icon"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16.4V5.2" /><path d="M7.4 9.6L12 5l4.6 4.6" /><path d="M4.6 15.4v2.6a2 2 0 0 0 2 2h10.8a2 2 0 0 0 2-2v-2.6" /></svg></span>
                    <span className="dk-dropzone-title">{reading ? t(lang, 'Reading the file…') : t(lang, 'Choose a video')}</span>
                    <span className="dk-dropzone-sub">{t(lang, 'MP4, WebM or MOV, up to 200 MB')}</span>
                </button>
                {file && <p className="dk-note">{file.name} · {fmtSize(file.size)}{probe?.duration ? ` · ${fmtDur(probe.duration)}` : ''}</p>}
                {error && <p className="dk-form-error" role="alert">{error}</p>}
                <div className="dk-upload-rules">
                    <p className="dk-upload-rules-h">{t(lang, 'Before you upload')}</p>
                    <ul className="dk-bullets">
                        <li>{t(lang, 'No content that breaks the community guidelines.')}</li>
                        <li>{t(lang, 'If it is AI-made, say so in the description.')}</li>
                        <li>{t(lang, 'You must own the video and the music in it.')}</li>
                    </ul>
                </div>
            </>}

            {step === 'details' && <>
                <div className="dk-upload-preview">
                    {thumb ? <img className="dk-upload-thumb" src={thumb} alt="" /> : <div className="dk-upload-thumb is-empty">{t(lang, 'No thumbnail yet')}</div>}
                    <div className="dk-upload-preview-lines">
                        <span className="dk-upload-file">{file?.name}</span>
                        <span className="dk-upload-meta">{fmtSize(file?.size || 0)} · {fmtDur(probe?.duration || 0)}</span>
                        <input ref={thumbInput} type="file" accept="image/*" className="dk-hidden-input" onChange={(e) => pickThumb(e.target.files?.[0] ?? null)} />
                        <button type="button" className="dk-linkbtn" onClick={() => thumbInput.current?.click()}>{t(lang, 'Pick another thumbnail')}</button>
                    </div>
                </div>

                <label className="dk-field-label" htmlFor="dk-up-title">{t(lang, 'Title')} <span className="dk-req">*</span></label>
                <input id="dk-up-title" className="dk-input" value={title} maxLength={100} placeholder={t(lang, 'What is this video about?')} onChange={(e) => setTitle(e.target.value.slice(0, 100))} />
                <p className={`dk-counter${title.length > 100 ? ' is-over' : ''}`}>{title.length}/100</p>

                <label className="dk-field-label" htmlFor="dk-up-desc">{t(lang, 'Description')}</label>
                <textarea id="dk-up-desc" className="dk-input dk-textarea" rows={4} value={desc} maxLength={2000} placeholder={t(lang, 'Tell people what this video is')} onChange={(e) => setDesc(e.target.value)} />
                <p className="dk-counter">{desc.length}/2000</p>

                <p className="dk-field-label">{t(lang, 'Category')}</p>
                <div className="dk-chips is-wrap" role="group" aria-label={t(lang, 'Category')}>
                    {CATS.map((c) => <button key={c} type="button" className={`dk-chip${category === c ? ' is-active' : ''}`} aria-pressed={category === c} onClick={() => setCategory(c)}>{t(lang, c)}</button>)}
                </div>

                <p className="dk-field-label">{t(lang, 'Visibility')}</p>
                <div className="dk-choice-list">
                    {([['public', 'Public', 'Anyone can see it'], ['unlisted', 'Unlisted', 'Only people with the link'], ['private', 'Private', 'Only you can see it']] as const).map(([id, label, note]) => <button key={id} type="button" className={`dk-choice${visibility === id ? ' is-on' : ''}`} onClick={() => setVisibility(id)}>
                        <span className="dk-choice-main">{t(lang, label)}</span>
                        <span className="dk-choice-note">{t(lang, note)}</span>
                    </button>)}
                </div>

                <p className="dk-field-label">{t(lang, 'Video language')}</p>
                <div className="dk-choice-list is-row">
                    <button type="button" className={`dk-choice${vidLang === 'hi' ? ' is-on' : ''}`} onClick={() => setVidLang('hi')}>{t(lang, 'Hindi')}</button>
                    <button type="button" className={`dk-choice${vidLang === 'en' ? ' is-on' : ''}`} onClick={() => setVidLang('en')}>{t(lang, 'English')}</button>
                </div>

                {error && <p className="dk-form-error" role="alert">{error}</p>}
                <div className="dk-row-btns">
                    <button type="button" className="dk-btn-ghost is-wide" onClick={leave}>{t(lang, 'Cancel')}</button>
                    <button type="button" className="dk-btn-primary is-wide" onClick={startUpload}>{t(lang, 'Upload')}</button>
                </div>
            </>}

            {step === 'uploading' && <>
                <p className="dk-upload-lead">{t(lang, 'Saving the video on this phone.')}</p>
                <div className="dk-progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
                    <span className="dk-progress-fill" style={{ width: `${Math.round(progress * 100)}%` }} />
                </div>
                <p className="dk-progress-text">{Math.round(progress * 100)}%</p>
                <div className="dk-row-btns">
                    <button type="button" className="dk-btn-ghost is-wide" onClick={cancelUpload}>{t(lang, 'Cancel upload')}</button>
                </div>
            </>}

            {step === 'done' && done && <>
                <div className="dk-upload-done">
                    <span className="dk-upload-done-mark" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.8 12.6l4.9 4.9L19.4 6.8" /></svg></span>
                    <p className="dk-upload-done-h">{t(lang, 'Uploaded')}</p>
                    <p className="dk-upload-done-b">{done.title}</p>
                </div>
                <p className="dk-note">{t(lang, 'It is in your channel and on Home now.')}</p>
                <div className="dk-row-btns">
                    <button type="button" className="dk-btn-primary is-wide" onClick={onBack}>{t(lang, 'Done')}</button>
                </div>
            </>}
            {channelName && step === 'pick' && <p className="dk-note">{t(lang, 'This goes to')} {channelName}</p>}
        </div>
    </div>;
}
