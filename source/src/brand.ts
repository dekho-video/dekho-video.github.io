// The app's name, written in both scripts it appears in. This is the only place
// the name is typed: every user-visible use reads it from here, so renaming the
// app is a change to these two lines and nothing else.
export const APP_NAME = 'Dekho';
export const APP_NAME_HI = 'देखो';

export const appName = (lang: 'hi' | 'en') => (lang === 'hi' ? APP_NAME_HI : APP_NAME);
