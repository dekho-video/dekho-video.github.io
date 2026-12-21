import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FileCard, useLocalState } from '@instinct/files';
import { ChannelScreen, CHANNEL_KEY, EMPTY_CHANNEL, type ChannelProfile } from './channel';
import { APP_NAME } from './brand';
import { SAMPLE_VIDEO_SRC } from './sample-video';
import { wipeAccount } from './wipe';
import { AnalyticsScreen } from './analytics';
import { DEFAULT_LANG, t } from './i18n';
import { UploadScreen } from './upload';
import { VideoScreen, type Comment, type RelatedItem } from './videopage';
import { ChannelPage, type ChannelVideo, type ChannelShort, type ChannelPost } from './channelpage';
import { NotificationsScreen, notifSeed } from './notifications';
import { getFile, readRecords, type UploadRecord } from './uploads';
import {
    AgeGate, BlockedScreen, ConsentScreen, DeleteScreen, DownloadScreen, GacScreen, GrievanceScreen,
    LegalScreen, OfficerScreen, ReportScreen, SettingsScreen,
    AGE_KEY, BLOCKS_KEY, LANG_KEY, SAVED_KEY, readAgeGate, readJSON, writeJSON, istNow,
    type BlockRecord, type Lang, type SettingsTarget,
} from './compliance';

type Theme = 'amoled' | 'default' | 'white';
type Tab = 'home' | 'shorts' | 'subs' | 'you';

type Channel = { id: string; name: string; handle: string; subsBase: number; initials: string; g1: string; g2: string; avatar?: string };

// The signed-in person's own channel. Their profile photo has to show up on
// their own videos everywhere, so every channel lookup for this id is merged
// with the saved profile.
const OWN_CHANNEL_ID = 'unbox';
type Video = {
    id: string; title: string; channel: string; category: string; views: number; age: string; dur: string;
    icon: IconName; g1: string; g2: string; desc: string; full?: string; ai?: boolean;
    thumb?: string; blobId?: string; createdAt?: number; isMine?: boolean; visibility?: string;
};

const CHANNELS: Channel[] = [
    { id: 'unbox', name: 'Unbox Karan', handle: '@unboxkaran', subsBase: 120000, initials: 'UK', g1: '#ff3d5a', g2: '#ff9d3d' },
    { id: 'aarav', name: 'Tech With Aarav', handle: '@techwithaarav', subsBase: 486000, initials: 'TA', g1: '#6c5ce7', g2: '#00b8d9' },
    { id: 'study', name: 'Study Buddy', handle: '@studybuddysol', subsBase: 212000, initials: 'SB', g1: '#12c2a0', g2: '#0b7a5c' },
    { id: 'gadget', name: 'Gadget Gyaan', handle: '@gadgetgyaan', subsBase: 93400, initials: 'GG', g1: '#f5b301', g2: '#ff5d3d' },
    { id: 'riya', name: 'Code with Riya', handle: '@codewithriya', subsBase: 74100, initials: 'CR', g1: '#00b8d9', g2: '#3d5afe' },
    { id: 'music', name: 'Music Nation', handle: '@musicnationin', subsBase: 1800000, initials: 'MN', g1: '#e056a0', g2: '#7a3dff' },
    { id: 'game', name: 'Game Zone India', handle: '@gamezoneindia', subsBase: 2300000, initials: 'GZ', g1: '#3ddc97', g2: '#0aa5ff' },
];

const VIDEOS: Video[] = [
    { id: 'v1', title: 'iPhone 17 Pro camera test: 5 things nobody tells you', channel: 'unbox', category: 'Tech', views: 184000, age: '2 days ago', dur: '12:04', icon: 'phone', g1: '#ff3d5a', g2: '#7a1d6b', desc: 'From night shooting to zoom, all on one phone. Every shot shows its settings on screen.' },
    { id: 'v2', title: 'Best 5G phone under ₹15,000: Mivi vs Realme', channel: 'aarav', category: 'Tech', views: 92000, age: '5 days ago', dur: '8:21', icon: 'chip', g1: '#6c5ce7', g2: '#123a7a', desc: 'Two phones, one budget. A straight test of battery, camera and heating.' },
    { id: 'v3', title: 'Business Laws: full syllabus revision in 3 hours', channel: 'study', category: 'Study', views: 41000, age: '1 week ago', dur: '2:41:10', icon: 'book', g1: '#12c2a0', g2: '#0b3d5c', desc: 'Every unit of semester 1 in one sitting, with the important sections and exam wording.' },
    { id: 'v4', title: 'Financial Accounting: balance sheet in 10 minutes', channel: 'study', category: 'Study', views: 63000, age: '3 days ago', dur: '11:38', icon: 'chart', g1: '#0aa5ff', g2: '#0b2a6b', desc: 'The flow from trading account to balance sheet, on one simple example.' },
    { id: 'v5', title: 'Lo-fi Hindi study mix: one hour of focus', channel: 'music', category: 'Music', views: 620000, age: '1 month ago', dur: '1:02:00', icon: 'music', g1: '#e056a0', g2: '#2a1b4d', ai: true, desc: 'A mix made for studying. Put on headphones and open your notebook.' },
    { id: 'v6', title: 'BGMI: 20 kills on the new map', channel: 'game', category: 'Gaming', views: 1200000, age: '4 days ago', dur: '18:26', icon: 'game', g1: '#3ddc97', g2: '#0b3d2e', desc: 'A full rotation of the new map with one squad. Full commentary.' },
    { id: 'v7', title: 'Can a smartwatch replace your phone? No.', channel: 'gadget', category: 'Tech', views: 28000, age: '6 days ago', dur: '7:15', icon: 'camera', g1: '#f5b301', g2: '#6b2a00', desc: 'The claims of a ₹3,000 watch and how it really behaves.' },
    { id: 'v8', title: 'Studio setup tour: a YouTube studio for ₹40,000', channel: 'unbox', category: 'Vlogs', views: 76000, age: '2 weeks ago', dur: '14:52', icon: 'camera', g1: '#ff8a3d', g2: '#5c1d3d', desc: 'Light, mic, background and editing desk, with the price of each in the description.' },
    { id: 'v9', title: 'Python in 7 days: day 1 basics', channel: 'riya', category: 'Tech', views: 154000, age: '1 week ago', dur: '22:10', icon: 'code', g1: '#00b8d9', g2: '#1b1b6b', desc: 'From variables to loops. Bring a notebook and a laptop and code along.' },
    { id: 'v10', title: 'BOM important questions: watch before the exam', channel: 'study', category: 'Study', views: 39000, age: '9 days ago', dur: '33:05', icon: 'book', g1: '#12c2a0', g2: '#143d5c', desc: '12 questions from past paper patterns, each with a short answer structure.' },
    { id: 'v11', title: 'AMOLED vs LCD: what is actually true', channel: 'unbox', category: 'Tech', views: 210000, age: '3 weeks ago', dur: '6:44', icon: 'phone', g1: '#ff3d5a', g2: '#3d1b2e', desc: 'True black, battery and burn-in, with both panels side by side.' },
    { id: 'v12', title: 'Free Fire settings that improve your aim', channel: 'game', category: 'Gaming', views: 430000, age: '2 weeks ago', dur: '9:58', icon: 'game', g1: '#3ddc97', g2: '#0b2e5c', desc: 'From sensitivity to HUD, set for your phone size.' },
    { id: 'v13', title: "Phone parts in Delhi's Sadar Bazar", channel: 'aarav', category: 'Vlogs', views: 58000, age: '1 week ago', dur: '16:20', icon: 'camera', g1: '#6c5ce7', g2: '#3d1b4d', desc: 'Market rates for displays, batteries and panels, with the bargaining on camera.' },
    { id: 'v14', title: 'Chill Hindi indie playlist 2026', channel: 'music', category: 'Music', views: 880000, age: '3 weeks ago', dur: '48:12', icon: 'music', g1: '#e056a0', g2: '#1b1b3d', ai: true, desc: 'New indie tracks in one playlist. Best for late nights.' },
];

type Short = { id: string; title: string; channel: string; likes: number; icon: IconName; g1: string; g2: string; ai?: boolean };

const SHORTS: Short[] = [
    { id: 's1', title: 'A ₹500 phone cooler', channel: 'unbox', likes: 18400, icon: 'chip', g1: '#ff3d5a', g2: '#4d1030' },
    { id: 's2', title: 'A Python loop in one line', channel: 'riya', likes: 9200, icon: 'code', g1: '#00b8d9', g2: '#101a4d' },
    { id: 's3', title: '30 seconds before the exam', channel: 'study', likes: 4100, icon: 'book', g1: '#12c2a0', g2: '#0b2f3d', ai: true },
    { id: 's4', title: 'AMOLED battery test', channel: 'gadget', likes: 25600, icon: 'phone', g1: '#f5b301', g2: '#4d1f00' },
    { id: 's5', title: 'One tap, headshot', channel: 'game', likes: 51200, icon: 'game', g1: '#3ddc97', g2: '#0b2f4d' },
    { id: 's6', title: 'A studio light for ₹1,200', channel: 'unbox', likes: 7800, icon: 'camera', g1: '#ff8a3d', g2: '#4d1030' },
];

// Sample comments that ship with the placeholder shorts, the same way the
// catalogue ships sample videos. They are read-only catalogue content; anything
// he adds is stored and shows above them.
// The long description behind "…more" on the watch page. The one-line `desc`
// is the lede he sees first; this is the rest: what the video covers, the
// timestamps, and the tags. Written per video so no two read the same.
const FULL_DESC: Record<string, string> = {
    v1: `Shot over four evenings in Delhi with nothing but the phone and a steady hand. No lights, no gimbal, no grading beyond what the camera app does.

0:00 What changed this year
1:20 Night mode at Connaught Place
4:05 The 5x zoom you will actually use
7:30 4K video with stabilisation on
10:10 The one setting I switch off first

#iPhone17Pro #camera #unboxkaran`,
    v2: `Both phones were bought at retail, not sent by a brand. Same SIM, same network, same three days of use.

0:00 The two phones
1:10 Battery drain test
3:40 Camera in daylight and at night
6:05 Heating while gaming
7:20 Which one I would buy

#5G #under15000 #smartphone`,
    v3: `Built from the last five years of question papers, not from a guide. Sections are read out so you can write them in the exam the way the examiner expects.

0:00:00 How to use this revision
0:04:10 Unit 1: contract basics
0:52:30 Unit 2: sale of goods
1:38:00 Unit 3: negotiable instruments
2:20:15 The five sections nobody skips

#businesslaws #semester1 #exam`,
    v4: `A small shop, twelve transactions, one balance sheet. Nothing is skipped, so you can pause anywhere and still follow.

0:00 Trading account
2:15 Profit and loss
5:40 Balance sheet
9:30 The three mistakes that cost marks

#accounting #balancesheet #commerce`,
    v5: `Recorded for one reason: to get you through a two hour study block without reaching for the phone. Nothing loud, nothing that pulls attention.

0:00 Slow start
18:20 The part I loop myself
41:00 Wind down

This mix was made with AI tools and arranged by hand. The instruments and the mixing are synthetic.

#lofi #studymusic #hindilofi`,
    v6: `Dropped in with one squad, no third party, and played for position instead of kills. Every call is in the audio, including the two that went wrong.

0:00 Drop and first rotation
3:20 The bridge fight
8:05 Third party at the compound
12:40 Last circle
16:10 Loadout and settings

#bgmi #newmap #20kills`,
    v7: `Seven days with the watch as my only phone. Calls, maps, payments and messages, plus what happens when the battery dies at 6 pm.

0:00 The claims
1:05 Calls and messages
3:20 Maps on a 1.8 inch screen
5:10 Payments
6:20 What broke first

#smartwatch #3000 #review`,
    v8: `Everything in the room, with the price of each piece, so you can copy the setup at your own budget. Two of the lights cost less than a phone case.

0:00 The room
1:30 Key light and why it is that size
4:10 Microphone and the noise problem
7:00 Background and depth
10:20 Desk and cable mess
12:40 Total cost

#studio #youtubesetup #40000`,
    v9: `Day one of seven. Nothing is assumed, everything is typed on screen, and the practice at the end is small enough to finish tonight.

0:00 What Python is used for
2:40 Installing and running
6:10 Variables and types
12:30 Loops
18:00 Practice: three small programs

#python #day1 #coding`,
    v10: `Twelve questions picked from repeated past papers, each answered in the shape the examiner wants: definition, points, example.

0:00 How to read this video
1:20 Questions 1 to 4
9:30 Questions 5 to 8
19:40 Questions 9 to 12
30:10 What to revise last

#bom #examprep #semester1`,
    v11: `Two phones, same wallpaper, same brightness, measured in a dark room. What is true, what is marketing, and what you will actually notice.

0:00 True black, up close
1:40 Battery with dark mode
3:30 Burn-in, honestly
5:00 Which one to buy

#amoled #lcd #display`,
    v12: `Settings first, then a full match with them on. The values are for a 6 inch screen, so adjust sensitivity by feel if your phone is bigger.

0:00 Why your aim drifts
1:30 Sensitivity
4:10 HUD layout
6:20 Drag and fire buttons
7:40 One match with the new setup

#freefire #settings #aim`,
    v13: `A morning in Sadar Bazar with a cracked display and a list of parts. Prices are what I actually paid, not what was quoted first.

0:00 The market
1:40 Display prices
5:20 Batteries
8:30 Panels and small parts
12:00 What I paid

#sadarbazar #delhi #phonerepair`,
    v14: `Forty eight minutes of new Hindi indie, in the order I would play it at 1 am. Track list is in the pinned comment.

0:00 Opening
12:40 The slow middle
31:10 The one everyone asks about

Collected and mixed with AI tools, then arranged by hand.

#indie #hindiindie #playlist`,
};

const SHORT_COMMENT_SEED: Record<string, Comment[]> = {
    s1: [
        { id: 'sc1-2', text: 'Ordered this after your video. Phone stays at 38 degrees now.', at: Date.now() - 26 * 3600000, likes: 42, replies: [] },
        { id: 'sc1-1', text: 'Bhai link mil jayega?', at: Date.now() - 5 * 3600000, likes: 8, replies: [] },
    ],
    s2: [
        { id: 'sc2-1', text: 'One line and I still had to watch it twice.', at: Date.now() - 2 * 86400000, likes: 27, replies: [] },
    ],
    s3: [
        { id: 'sc3-1', text: 'Watching this 30 seconds before viva, wish me luck.', at: Date.now() - 12 * 3600000, likes: 61, replies: [] },
    ],
    s4: [
        { id: 'sc4-1', text: 'Tested on my phone: 6 hours of screen on time.', at: Date.now() - 3 * 86400000, likes: 19, replies: [] },
    ],
    s5: [
        { id: 'sc5-1', text: 'Sensitivity settings please, full video chahiye.', at: Date.now() - 9 * 3600000, likes: 34, replies: [] },
    ],
    s6: [
        { id: 'sc6-1', text: 'Ordered. Rs 1,200 is a steal for this light.', at: Date.now() - 30 * 3600000, likes: 12, replies: [] },
    ],
};

const CATEGORIES = ['All', 'Tech', 'Study', 'Music', 'Gaming', 'Vlogs'];

const THEMES: { id: Theme; label: string; note: string }[] = [
    { id: 'amoled', label: 'AMOLED', note: 'Pure black' },
    { id: 'default', label: 'Default', note: 'Dark grey' },
    { id: 'white', label: 'White', note: 'Light' },
];

type IconName =
    | 'play' | 'pause' | 'search' | 'close' | 'check' | 'back' | 'thumbUp' | 'home'
    | 'bell' | 'user' | 'phone' | 'chip' | 'book' | 'chart' | 'music' | 'game' | 'camera' | 'code' | 'sparkle'
    | 'up' | 'down' | 'shorts' | 'gear' | 'plus' | 'bookmark' | 'comment' | 'share' | 'link' | 'repeat';

function Icon({ name, size = 22, filled = false }: { name: IconName; size?: number; filled?: boolean }) {
    const stroke = filled ? 'none' : 'currentColor';
    const fill = filled ? 'currentColor' : 'none';
    const common = { width: size, height: size, viewBox: '0 0 24 24', fill, stroke, strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, focusable: 'false' as const };
    switch (name) {
        case 'play': return <svg {...common}><path d="M8 5.2v13.6L19 12z" fill="currentColor" stroke="none" /></svg>;
        case 'pause': return <svg {...common}><rect x="6.8" y="5" width="3.6" height="14" rx="1.3" fill="currentColor" /><rect x="13.6" y="5" width="3.6" height="14" rx="1.3" fill="currentColor" /></svg>;
        case 'search': return <svg {...common}><circle cx="11" cy="11" r="6.4" /><path d="M16 16l4.2 4.2" /></svg>;
        case 'close': return <svg {...common}><path d="M6 6l12 12M18 6L6 18" /></svg>;
        case 'check': return <svg {...common}><path d="M4.8 12.6l4.9 4.9L19.4 6.8" /></svg>;
        case 'back': return <svg {...common}><path d="M14.5 5.5L8 12l6.5 6.5" /></svg>;
        case 'thumbUp': return <svg {...common}><path d="M7.2 10.4V20h9.6a2 2 0 0 0 2-1.7l.9-5.6a2 2 0 0 0-2-2.3h-4.1l.6-3.3A1.9 1.9 0 0 0 12.4 4.6L7.2 10.4Z" /><path d="M7.2 10.4H4.3V20h2.9" /></svg>;
        case 'home': return <svg {...common}><path d="M4 11.3L12 4l8 7.3V20a1 1 0 0 1-1 1h-4.4v-6H9.4v6H5a1 1 0 0 1-1-1z" /></svg>;
        case 'bell': return <svg {...common}><path d="M6.6 10.2a5.4 5.4 0 0 1 10.8 0c0 3.9 1.6 5.6 1.6 5.6H5s1.6-1.7 1.6-5.6Z" /><path d="M10 19a2 2 0 0 0 4 0" /></svg>;
        case 'user': return <svg {...common}><circle cx="12" cy="8.4" r="3.6" /><path d="M5 20c1.3-3.5 3.9-5.1 7-5.1s5.7 1.6 7 5.1" /></svg>;
        case 'phone': return <svg {...common}><rect x="7" y="3" width="10" height="18" rx="2.6" /><path d="M10.6 6.2h2.8" /></svg>;
        case 'chip': return <svg {...common}><rect x="7.2" y="7.2" width="9.6" height="9.6" rx="2.2" /><path d="M10 3.2v4M14 3.2v4M10 16.8v4M14 16.8v4M3.2 10h4M3.2 14h4M16.8 10h4M16.8 14h4" /></svg>;
        case 'book': return <svg {...common}><path d="M5 4.6h6.2a2.2 2.2 0 0 1 2.2 2.2V20a2.6 2.6 0 0 0-2.6-2.4H5z" /><path d="M19 4.6h-4.4a2.2 2.2 0 0 0-1.2.4V20a2.6 2.6 0 0 1 2.6-2.4H19z" /></svg>;
        case 'chart': return <svg {...common}><path d="M5.5 20v-6.2M12 20V4.6M18.5 20v-9.4" /></svg>;
        case 'music': return <svg {...common}><circle cx="7.6" cy="17.2" r="2.6" /><circle cx="17.4" cy="15.2" r="2.6" /><path d="M10.2 17.2V6.8l9.8-2.2v10.6" /></svg>;
        case 'game': return <svg {...common}><rect x="2.8" y="7.6" width="18.4" height="9.2" rx="4.6" /><path d="M7.4 12.2h2.6M8.7 10.9v2.6" /><circle cx="15.4" cy="11.8" r="0.9" fill="currentColor" stroke="none" /><circle cx="17.6" cy="13.8" r="0.9" fill="currentColor" stroke="none" /></svg>;
        case 'camera': return <svg {...common}><rect x="2.8" y="7" width="12.4" height="10" rx="2.6" /><path d="M15.2 12l5.6-3.2v6.4z" /></svg>;
        case 'code': return <svg {...common}><path d="M9 8.2L5 12l4 3.8M15 8.2L19 12l-4 3.8" /></svg>;
        case 'comment': return <svg {...common}><path d="M4.6 6.4h14.8v9.2H12l-4.6 3.4v-3.4H4.6z" /></svg>;
        case 'share': return <svg {...common}><path d="M12 15.4V4.6" /><path d="M8 8.2L12 4.4l4 3.8" /><path d="M5.4 14.2v4a1.8 1.8 0 0 0 1.8 1.8h9.6a1.8 1.8 0 0 0 1.8-1.8v-4" /></svg>;
        case 'link': return <svg {...common}><path d="M10 13.8a3.6 3.6 0 0 0 5.1 0l2.6-2.6a3.6 3.6 0 0 0-5.1-5.1L11 7.7" /><path d="M14 10.2a3.6 3.6 0 0 0-5.1 0l-2.6 2.6a3.6 3.6 0 0 0 5.1 5.1l1.6-1.6" /></svg>;
        case 'repeat': return <svg {...common}><path d="M4.8 9.6a5.2 5.2 0 0 1 5.2-4.6h6.4" /><path d="M14 2.6l2.8 2.4-2.8 2.4" /><path d="M19.2 14.4a5.2 5.2 0 0 1-5.2 4.6H7.6" /><path d="M10 21.4L7.2 19l2.8-2.4" /></svg>;
        case 'up': return <svg {...common}><path d="M6 14.5l6-6 6 6" /></svg>;
        case 'down': return <svg {...common}><path d="M6 9.5l6 6 6-6" /></svg>;
        case 'shorts': return <svg {...common}><rect x="6.4" y="2.8" width="11.2" height="18.4" rx="3.4" /><path d="M11 9.2l4 2.8-4 2.8z" fill="currentColor" stroke="none" /></svg>;
        case 'gear': return <svg {...common}><circle cx="12" cy="12" r="3.1" /><path d="M19.4 13.6a7.8 7.8 0 0 0 0-3.2l1.7-1.3-1.9-3.3-2 .8a7.7 7.7 0 0 0-2.8-1.6L14.1 3h-4.2l-.3 2a7.7 7.7 0 0 0-2.8 1.6l-2-.8L2.9 9.1l1.7 1.3a7.8 7.8 0 0 0 0 3.2l-1.7 1.3 1.9 3.3 2-.8a7.7 7.7 0 0 0 2.8 1.6l.3 2h4.2l.3-2a7.7 7.7 0 0 0 2.8-1.6l2 .8 1.9-3.3z" /></svg>;
        case 'plus': return <svg {...common}><path d="M12 5.4v13.2M5.4 12h13.2" /></svg>;
        case 'bookmark': return <svg {...common}><path d="M6.6 4.6h10.8v15.2L12 15.6l-5.4 4.2z" /></svg>;
        case 'sparkle': return <svg {...common}><circle cx="12" cy="12" r="4.1" /><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M18.4 5.6l-1.5 1.5M7.1 16.9l-1.5 1.5" /></svg>;
        default: return null;
    }
}

const fmtDurLabel = (sec: number): string => {
    const s = Math.max(0, Math.round(sec || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    const p = (n: number) => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${p(m)}:${p(r)}` : `${m}:${p(r)}`;
};

const exact = (n: number) => n.toLocaleString('en-IN');
const fmt = (n: number) => (n >= 1000000 ? `${(n / 1000000).toFixed(1).replace('.0', '')}M` : n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')}K` : String(n));

function channelOf(id: string): Channel {
    return CHANNELS.find((c) => c.id === id) ?? CHANNELS[0];
}

function Avatar({ channel, size = 34 }: { channel: Channel; size?: number }) {
    const art = channel.avatar;
    return <span
        className="dk-avatar"
        style={{
            width: size,
            height: size,
            fontSize: size * 0.36,
            ...(art
                ? { backgroundImage: `url(${art})`, backgroundSize: 'cover', backgroundPosition: 'center', color: 'transparent' }
                : { backgroundImage: `linear-gradient(135deg, ${channel.g1}, ${channel.g2})`, color: '#fff' }),
        }}
        aria-hidden="true"
    >{art ? '' : channel.initials}</span>;
}

function SubPill({ on, onClick, lang, compact = false }: { on: boolean; onClick: () => void; lang: Lang; compact?: boolean }) {
    return <button type="button" className={`dk-pill${on ? ' is-on' : ''}${compact ? ' is-compact' : ''}`} onClick={onClick} aria-pressed={on}>
        {on ? <><Icon name="check" size={compact ? 13 : 15} /><span>{t(lang, 'Subscribed')}</span></> : <span>{t(lang, 'Subscribe')}</span>}
    </button>;
}

// "2 days ago" is stored in English on the video records; say it in the
// language the app is running in.
function ageLabel(age: string, lang: Lang): string {
    if (lang === 'en') return age;
    const m = /^(\d+)\s+(day|days|week|weeks|month|months)\s+ago$/.exec(age.trim());
    if (!m) return age;
    const n = m[1];
    const unit = m[2];
    if (unit.startsWith('day')) return `${n} दिन पहले`;
    if (unit.startsWith('week')) return `${n} हफ़्ते पहले`;
    return `${n} महीने पहले`;
}

function Thumb({ video, big = false }: { video: Video; big?: boolean }) {
    if (video.thumb) {
        return <span className={`dk-thumb${big ? ' is-big' : ''}`}>
            <span className="dk-thumb-art" style={{ backgroundImage: `url(${video.thumb})` }} />
            {video.ai && <span className="dk-ai-badge" aria-label="AI generated video">AI</span>}
            {!big && <span className="dk-dur">{video.dur}</span>}
        </span>;
    }
    return <span className={`dk-thumb${big ? ' is-big' : ''}`} style={{ background: `linear-gradient(135deg, ${video.g1} 0%, ${video.g2} 100%)` }}>
        <span className="dk-thumb-glow" />
        <span className="dk-thumb-icon"><Icon name={video.icon} size={big ? 64 : 40} /></span>
        {video.ai && <span className="dk-ai-badge" aria-label="AI generated video">AI</span>}
        {!big && <span className="dk-dur">{video.dur}</span>}
    </span>;
}

export function App() {
    const [themeStored, setThemeStored] = useLocalState<Theme>('dekho.theme.v1', 'amoled');
    const [themeLocal, setThemeLocal] = useState<Theme | null>(null);
    const theme: Theme = themeLocal ?? themeStored ?? 'amoled';

    const [subsStored, setSubsStored] = useLocalState<string[]>('dekho.subs.v1', ['aarav', 'study']);
    const [subsLocal, setSubsLocal] = useState<string[] | null>(null);
    const subs: string[] = subsLocal ?? subsStored ?? [];

    const [tab, setTab] = useState<Tab>('home');
    const [chip, setChip] = useState('All');
    const [query, setQuery] = useState('');
    const [searchOpen, setSearchOpen] = useState(false);
    const [openId, setOpenId] = useState<string | null>(null);
    const [liked, setLiked] = useLocalState<string[]>('dekho.liked.v1', []);
    const [playing, setPlaying] = useState(false);
    const [descOpen, setDescOpen] = useState(false);
    const [shortsOpen, setShortsOpen] = useState(false);
    // The Shorts player opens from whichever tab is on screen, so Back has to
    // know that tab and where its feed was left. Hard-wiring Home was the bug.
    const [shortsFrom, setShortsFrom] = useState<Tab>('home');
    const shortsScroll = useRef(0);
    const [langStored, setLangStored] = useLocalState<Lang>(LANG_KEY, DEFAULT_LANG);
    const [langLocal, setLangLocal] = useState<Lang | null>(null);
    const lang: Lang = langLocal ?? langStored ?? DEFAULT_LANG;
    const setLang = (l: Lang) => { clearSnack(); setLangLocal(l); setLangStored(l); };

    type Route =
        | { name: 'main' }
        | { name: 'edit'; from?: 'channel' }
        | { name: 'notif' }
        | { name: 'analytics' }
        | { name: 'saved' }
        | { name: 'settings' }
        | { name: 'legal'; docId: string }
        | { name: 'grievance'; preset?: string }
        | { name: 'officer' }
        | { name: 'gac' }
        | { name: 'consent' }
        | { name: 'download' }
        | { name: 'blocked' }
        | { name: 'delete' }
        | { name: 'report'; target: { type: 'video' | 'channel'; id: string; title: string } }
        | { name: 'upload' }
        | { name: 'channel'; id: string };
    const [route, setRoute] = useState<Route>({ name: 'main' });
    // A real back stack. Each entry remembers the whole screen he left behind:
    // the route, which tab was open, any video or shorts player, and how far he
    // had scrolled. Back restores that exact screen instead of dropping to Home.
    type Snap = { route: Route; tab: Tab; openId: string | null; shortsOpen: boolean; scrollTop: number };
    const [stack, setStack] = useState<Snap[]>([]);
    const activeScroll = () => document.querySelector<HTMLElement>('.dk-scroll, .dk-edit-body, .dk-channel-scroll, .dk-an-body');
    const snap = (): Snap => ({ route, tab, openId, shortsOpen, scrollTop: activeScroll()?.scrollTop ?? 0 });
    // Restoring the offset is not a one-shot job. Coming back from a screen that
    // lives outside the feed (a channel, settings) remounts the scroll container,
    // so the element we wrote to can be replaced a frame later by a fresh one at
    // zero. Re-apply the offset across the next few frames, and stop the moment
    // he scrolls himself.
    // Restoring the offset has to survive the screen being rebuilt: coming back
    // from a channel, settings or a video remounts the scroll container, so a
    // write against the old element (or against a container whose content has
    // not been laid out yet, which clamps the offset) is lost. The intent is
    // held for a moment and re-applied on every frame and every render, against
    // every scroll container on screen, until it sticks or he scrolls himself.
    const scrollIntent = useRef<{ top: number; until: number } | null>(null);
    const applyScrollIntent = () => {
        const intent = scrollIntent.current;
        if (!intent) return;
        if (Date.now() > intent.until) { scrollIntent.current = null; return; }
        document.querySelectorAll<HTMLElement>('.dk-scroll, .dk-edit-body, .dk-channel-scroll, .dk-an-body').forEach((box) => {
            const reachable = Math.max(0, box.scrollHeight - box.clientHeight);
            const target = Math.min(intent.top, reachable);
            if (Math.abs(box.scrollTop - target) > 1) box.scrollTo({ top: target, behavior: 'auto' });
        });
    };
    const restoreScroll = (top: number) => {
        scrollIntent.current = { top, until: Date.now() + 1400 };
        const cancel = () => { scrollIntent.current = null; };
        // Only a real gesture on the page may cancel the restore, and never the
        // first instant of it, when a synthetic event from the tap could land.
        const arm = () => {
            window.addEventListener('touchstart', cancel, { passive: true });
            window.addEventListener('wheel', cancel, { passive: true });
        };
        window.setTimeout(arm, 120);
        window.setTimeout(() => {
            window.removeEventListener('touchstart', cancel);
            window.removeEventListener('wheel', cancel);
        }, 1500);
        const tick = () => { if (scrollIntent.current) { applyScrollIntent(); window.requestAnimationFrame(tick); } };
        applyScrollIntent();
        window.requestAnimationFrame(tick);
    };
    useEffect(() => { applyScrollIntent(); });
    const pushSnap = (): Snap => { const s = snap(); setStack((st) => [...st, s]); return s; };
    const go = (r: Route) => { clearSnack(); scrollIntent.current = null; pushSnap(); setRoute(r); toTop(); };
    const goMain = () => { clearSnack(); setStack([]); setRoute({ name: 'main' }); toTop(); };
    // One step back, in state terms. Used by both the arrow and the phone button.
    const backState = () => {
        clearSnack();
        const prev = stack.length ? stack[stack.length - 1] : null;
        setStack(stack.length ? stack.slice(0, -1) : []);
        setSearchOpen(false);
        if (!prev) {
            // Nothing left above the tab level: a tab other than Home steps back
            // to Home, which is what he expects from the phone's back button.
            setRoute({ name: 'main' });
            setOpenId(null);
            setShortsOpen(false);
            if (tab !== 'home') { setTab('home'); toTop(); }
            return;
        }
        setRoute(prev.route);
        setTab(prev.tab);
        setOpenId(prev.openId);
        setShortsOpen(prev.shortsOpen);
        restoreScroll(prev.scrollTop);
    };
    const shortsShowing = () => shortsOpen || tab === 'shorts';
    // Leaving the player: back to the tab he opened it from, with that feed
    // scrolled where he left it. The in-app Back and the phone button both
    // come through here, so the two paths cannot disagree.
    const exitShorts = () => {
        clearSnack();
        setShortsOpen(false);
        setOpenId(null);
        setTab(shortsFrom);
        restoreScroll(shortsScroll.current);
    };
    const stepBack = () => {
        if (avView) { closeAv(); return; }
        if (shortSheet) { closeShortSheet(); return; }
        const top = stack.length ? stack[stack.length - 1] : null;
        // A video or the shorts player opened from the feed is not its own stack
        // entry, so close it here and put the feed back where it was.
        if (openId && (!top || top.route.name === 'main')) { clearSnack(); setOpenId(null); restoreScroll(savedScroll.current); return; }
        if (shortsShowing() && (!top || top.route.name === 'main')) { exitShorts(); return; }
        backState();
    };
    // The arrow consumes the same history entry the phone button would, so the
    // two paths can never drift apart.
    const back = () => {
        if (poppingRef.current) return;
        if (historyDepth() > 0) {
            poppingRef.current = true;
            try { window.history.back(); } catch (e) { poppingRef.current = false; stepBack(); }
            window.setTimeout(() => {
                if (poppingRef.current) { poppingRef.current = false; stepBack(); }
            }, 400);
            return;
        }
        stepBack();
    };
    const [ageRecord, setAgeRecord] = useState(() => readAgeGate());
    const [blocks, setBlocks] = useState<BlockRecord[]>(() => readJSON<BlockRecord[]>(BLOCKS_KEY, []));
    const [savedIds, setSavedIds] = useState<string[]>(() => readJSON<string[]>(SAVED_KEY, []));
    // Two sample posts so the Community tab is not empty on a fresh install,
    // the same way the catalogue ships with sample videos.
    const seedPosts: ChannelPost[] = useMemo(() => [
        { id: 'p-seed-1', text: 'New video is up: the Rs 15,000 5G comparison. Tell me which phone you would pick.', at: Date.now() - 2 * 86400000 },
        { id: 'p-seed-2', text: 'Next week: a studio setup tour under Rs 40,000. What should I cover first?', at: Date.now() - 5 * 86400000 },
    ], []);
    const [posts, setPosts] = useLocalState<ChannelPost[]>('dekho.posts.v1', seedPosts);
    // Notifications: the seed is fixed per install, and what he read or cleared
    // is kept separately so clearing does not delete the record of it.
    const notifAll = useMemo(() => notifSeed(), []);
    const [avView, setAvView] = useState<{ img: string; grad: string; initials: string; rect?: { x: number; y: number; w: number; h: number } } | null>(null);
    const [avIn, setAvIn] = useState(false);
    // Closing is immediate and single-step: X, a tap outside, the arrow and the
    // phone's back button all land back on the screen underneath.
    const closeAv = () => { setAvIn(false); setAvView(null); };
    // X and a tap outside consume the overlay's own history entry, the same entry
    // the phone's back button pops, so the two can never drift apart.
    const [shortSheet, setShortSheet] = useState<'comment' | 'share' | null>(null);
    const [shortDraft, setShortDraft] = useState('');
    // The sheets are dismissed the same three ways the photo overlay is: the X,
    // a tap on the dim area, and the phone's back button. All of them consume
    // the sheet's own history entry so the two paths cannot drift apart.
    const closeShortSheetNow = () => setShortSheet(null);
    const closeShortSheet = () => {
        if (poppingRef.current) { closeShortSheetNow(); return; }
        if (historyDepth() > 0) {
            poppingRef.current = true;
            try { window.history.back(); } catch (e) { poppingRef.current = false; closeShortSheetNow(); }
            window.setTimeout(() => {
                if (poppingRef.current) { poppingRef.current = false; closeShortSheetNow(); }
            }, 400);
            return;
        }
        closeShortSheetNow();
    };
    const closeOverlay = () => {
        if (poppingRef.current) { closeAv(); return; }
        if (historyDepth() > 0) {
            poppingRef.current = true;
            try { window.history.back(); } catch (e) { poppingRef.current = false; closeAv(); }
            window.setTimeout(() => {
                if (poppingRef.current) { poppingRef.current = false; closeAv(); }
            }, 400);
            return;
        }
        closeAv();
    };
    // Play the grow-from-the-avatar animation once the overlay is mounted.
    useEffect(() => {
        if (!avView) { setAvIn(false); return; }
        const id = window.requestAnimationFrame(() => window.requestAnimationFrame(() => setAvIn(true)));
        return () => window.cancelAnimationFrame(id);
    }, [avView]);
    // A photo that cannot load must never leave an empty circle: fall back to the
    // initials/gradient the avatar was showing.
    useEffect(() => {
        if (!avView || !avView.img) return;
        const probe = new Image();
        probe.onerror = () => setAvView((v) => (v ? { ...v, img: '' } : v));
        probe.src = avView.img;
    }, [avView]);
    const [notifRead, setNotifRead] = useLocalState<string[]>('dekho.notifread.v1', []);
    const [notifCleared, setNotifCleared] = useLocalState<string[]>('dekho.notifcleared.v1', []);
    const notifItems = useMemo(() => notifAll.filter((n) => !notifCleared.includes(n.id)), [notifAll, notifCleared]);
    const notifUnread = notifItems.filter((n) => !notifRead.includes(n.id)).length;
    const [uploads, setUploads] = useState<UploadRecord[]>(() => readRecords());
    const [blobUrls, setBlobUrls] = useState<Record<string, string>>({});
    const [dislikes, setDislikes] = useLocalState<string[]>('dekho.disliked.v1', []);
    const [commentsAll, setCommentsAll] = useLocalState<Record<string, Comment[]>>('dekho.comments.v1', {});
    const [commentSort, setCommentSort] = useLocalState<'new' | 'top'>('dekho.commentsort.v1', 'new');
    const [autoplay, setAutoplay] = useLocalState<boolean>('dekho.autoplay.v1', true);
    const savedScroll = useRef(0);
    // Moving to the next or previous video stays on the same screen, so it must not
    // leave a history entry behind: back still returns to the screen he came from.
    const noPushRef = useRef(false);

    // Uploaded videos first, then the sample catalog. Private uploads stay out of
    // the public surfaces; unlisted ones only show inside the channel page.
    const allVideos: Video[] = useMemo(() => {
        const mine: Video[] = uploads.map((r) => ({
            id: r.id,
            title: r.title,
            channel: r.channel,
            category: r.category,
            views: 0,
            age: '',
            dur: fmtDurLabel(r.duration),
            icon: 'phone',
            g1: '#2f6bff',
            g2: '#123a7a',
            desc: r.description,
            thumb: r.thumb,
            blobId: r.id,
            createdAt: r.createdAt,
            isMine: true,
            visibility: r.visibility,
        }));
        return [...mine, ...VIDEOS];
    }, [uploads]);

    const publicVideos = useMemo(() => allVideos.filter((v) => (v.visibility ? v.visibility === 'public' : true)), [allVideos]);

    const videoAge = (v: Video): string => v.createdAt
        ? new Date(v.createdAt).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
        : ageLabel(v.age, lang);
    const [menuOpen, setMenuOpen] = useState(false);
    type Snack = { id: number; text: string; actionLabel?: string; action?: () => void };
    const [snack, setSnack] = useState<Snack | null>(null);
    const snackTimer = useRef<number | null>(null);
    const snackSeq = useRef(0);

    // One snackbar, one timer. A new message takes over the slot and the timer,
    // so a leftover timer can never close a newer message early or leave an
    // element behind. Every snackbar closes itself after four seconds.
    const clearSnack = useCallback(() => {
        if (snackTimer.current !== null) { window.clearTimeout(snackTimer.current); snackTimer.current = null; }
        setSnack(null);
    }, []);
    const showSnack = useCallback((next: { text: string; actionLabel?: string; action?: () => void }) => {
        if (snackTimer.current !== null) window.clearTimeout(snackTimer.current);
        snackSeq.current += 1;
        setSnack({ ...next, id: snackSeq.current });
        snackTimer.current = window.setTimeout(() => { snackTimer.current = null; setSnack(null); }, 4000);
    }, []);
    useEffect(() => () => { if (snackTimer.current !== null) window.clearTimeout(snackTimer.current); }, []);
    const persistBlocks = (next: BlockRecord[]) => { setBlocks(next); writeJSON(BLOCKS_KEY, next); };
    const blockChannel = (id: string) => {
        if (blocks.some((b) => b.id === id)) return;
        const name = chan(id).name;
        const before = blocks;
        const next = [...blocks, { id, name, at: istNow() }];
        persistBlocks(next);
        setMenuOpen(false);
        setOpenId(null);
        setTab('home');
        showSnack({
            text: `${name} is blocked. You will not see their videos.`,
            actionLabel: t(lang, 'Undo'),
            action: () => { persistBlocks(before); },
        });
    };
    const toggleSaved = (id: string) => {
        const has = savedIds.includes(id);
        const next = has ? savedIds.filter((x) => x !== id) : [...savedIds, id];
        setSavedIds(next);
        writeJSON(SAVED_KEY, next);
        setMenuOpen(false);
        showSnack({ text: has ? t(lang, 'Removed from saved') : t(lang, 'Saved') });
    };
    const addPost = (text: string) => {
        const next = [{ id: `p${Date.now()}`, text, at: Date.now() }, ...posts];
        setPosts(next);
    };
    const deletePost = (id: string) => setPosts(posts.filter((p) => p.id !== id));
    // Copying has to actually copy. The async clipboard needs a real tap, so it
    // is tried first, then the old selection-based copy as a fallback, and the
    // snack only says "Link copied" when one of them reported success.
    const copyText = async (text: string): Promise<boolean> => {
        try {
            if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return true; }
        } catch (e) { /* fall through to the selection copy */ }
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.top = '-1000px';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            ta.setSelectionRange(0, text.length);
            const ok = document.execCommand('copy');
            document.body.removeChild(ta);
            return ok;
        } catch (e) { return false; }
    };
    const copyLink = (id: string, kind: 'video' | 'channel' = 'video') => {
        const url = `${location.origin}${location.pathname}#${kind}-${id}`;
        copyText(url).then((ok) => {
            setMenuOpen(false);
            showSnack({ text: ok ? t(lang, 'Link copied') : t(lang, 'Could not copy the link') });
        });
    };
    const openSetting = (t: SettingsTarget) => {
        if (t === 'edit') return go({ name: 'edit' });
        if (t === 'consent') return go({ name: 'consent' });
        if (t === 'download') return go({ name: 'download' });
        if (t === 'blocked') return go({ name: 'blocked' });
        if (t === 'delete') return go({ name: 'delete' });
        if (t === 'grievance') return go({ name: 'grievance' });
        if (t === 'problem') return go({ name: 'grievance', preset: 'app' });
        if (t === 'officer') return go({ name: 'officer' });
        if (t === 'gac') return go({ name: 'gac' });
        if (t.indexOf('legal:') === 0) return go({ name: 'legal', docId: t.slice(6) });
        go({ name: 'main' });
    };
    const [channelStored, setChannelStored] = useLocalState<ChannelProfile | null>(CHANNEL_KEY, null);
    const [channelLocal, setChannelLocal] = useState<ChannelProfile | null>(null);
    const channel: ChannelProfile | null = channelLocal ?? channelStored ?? null;
    const saveChannel = (next: ChannelProfile) => {
        setChannelLocal(next);
        setChannelStored(next);
        setStack([]);
        setRoute({ name: 'main' });
        toTop();
    };
    const [shortIndex, setShortIndex] = useState(0);
    // Shorts has no end: the pool grows a cycle at a time as he nears the last one.
    const [shortPool, setShortPool] = useState<Short[]>(SHORTS);
    const growShorts = () => {
        setShortPool((pool) => {
            const cycle = Math.floor(pool.length / SHORTS.length);
            return [...pool, ...SHORTS.map((sh, i) => ({ ...sh, id: `${sh.id}~${cycle + i}` }))];
        });
    };
    const touchY = useRef<number | null>(null);
    // A vertical swipe that starts on the action rail must move the feed, not
    // fire the button it started on, so a gesture marks the moment it ended.
    const swipeAt = useRef(0);
    const topRef = useRef<HTMLDivElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        document.documentElement.dataset.dk = theme;
    }, [theme]);

    // Uploaded files live in IndexedDB; give the player a URL for each one.
    useEffect(() => {
        let alive = true;
        (async () => {
            for (const rec of uploads) {
                if (blobUrls[rec.id]) continue;
                try {
                    const blob = await getFile(rec.id);
                    if (blob && alive) setBlobUrls((map) => ({ ...map, [rec.id]: URL.createObjectURL(blob) }));
                } catch (e) { /* file missing: the player says so */ }
            }
        })();
        return () => { alive = false; };
    }, [uploads]);

    // The page language drives the font: Latin in English, Devanagari in Hindi.
    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    // Copy link writes #video-<id>; opening that link has to land on the video.
    useEffect(() => {
        const openFromHash = () => {
            const hash = window.location.hash || '';
            const mv = /^#video-(.+)$/.exec(hash);
            if (mv) { const found = allVideos.find((v) => v.id === mv[1]); if (found) setOpenId(found.id); return; }
            // A shared short opens the player on that short, so the copied link
            // is a real link and not a dead one.
            const mc = /^#channel-(.+)$/.exec(hash);
            if (mc) {
                const found = CHANNELS.find((c) => c.id === mc[1]) ?? (mc[1] === OWN_CHANNEL_ID ? CHANNELS[0] : null);
                if (found) go({ name: 'channel', id: found.id });
                return;
            }
            const ms = /^#short-(.+)$/.exec(hash);
            if (ms) {
                const i = SHORTS.findIndex((sh) => sh.id === ms[1]);
                if (i >= 0) { setShortsFrom('home'); setShortIndex(i); setTab('shorts'); }
            }
        };
        openFromHash();
        window.addEventListener('hashchange', openFromHash);
        return () => window.removeEventListener('hashchange', openFromHash);
    }, [allVideos]);

    // Android back closes the app instead of stepping back inside it unless we
    // leave a history entry for every screen change. Push one per change, and
    // step back ourselves when the browser pops it.
    const sigRef = useRef<string | null>(null);
    const poppingRef = useRef(false);
    // We restore scroll ourselves; the browser's own restoration fights it.
    useEffect(() => { try { window.history.scrollRestoration = 'manual'; } catch (e) { /* ignore */ } }, []);
    const historyDepth = () => {
        const state = window.history.state as { dk?: number } | null;
        return state && typeof state.dk === 'number' ? state.dk : 0;
    };
    useEffect(() => {
        const sig = JSON.stringify({ r: route.name, tab, openId, shortsOpen, av: avView ? 1 : 0, sheet: shortSheet ?? '' });
        if (sigRef.current === sig) return;
        const first = sigRef.current === null;
        sigRef.current = sig;
        if (noPushRef.current) { noPushRef.current = false; return; }
        if (first) {
            // Root entry, owned by us so the depth is known from here on.
            try { window.history.replaceState({ dk: 0 }, ''); } catch (e) { /* ignore */ }
            return;
        }
        if (poppingRef.current) { poppingRef.current = false; return; }
        // Every screen above the root owns a history entry, so the phone's back
        // button steps back one screen instead of closing the app.
        try { window.history.pushState({ dk: historyDepth() + 1 }, ''); } catch (e) { /* ignore */ }
    }, [route, tab, openId, shortsOpen, avView, shortSheet]);

    useEffect(() => {
        const onPop = () => {
            poppingRef.current = true;
            // Never let this flag stick: a stuck flag silently stops every later
            // screen from getting its own history entry, and then the phone's
            // back button closes the app instead of stepping back.
            window.setTimeout(() => { poppingRef.current = false; }, 500);
            stepBack();
        };
        window.addEventListener('popstate', onPop);
        return () => window.removeEventListener('popstate', onPop);
    }, [openId, shortsOpen, route, tab, stack, avView, shortSheet, shortsFrom]);

    const chooseTheme = (next: Theme) => {
        clearSnack();
        setThemeLocal(next);
        setThemeStored(next);
    };

    // Every Subscribe button in the app goes through this one function and every
    // count is read from the same `subs` list, so the pill, the channel card, the
    // video page and the Subscribed tab can never disagree.
    const toggleSub = (id: string) => {
        const wasOn = subs.includes(id);
        const before = subs;
        const next = wasOn ? subs.filter((s) => s !== id) : [...subs, id];
        setSubsLocal(next);
        setSubsStored(next);
        const name = chan(id).name;
        showSnack({
            text: wasOn ? `Unsubscribed from ${name}` : `Subscribed to ${name}`,
            actionLabel: t(lang, 'Undo'),
            action: () => {
                // Undo puts back the list exactly as it was before this tap, so
                // it reverses this one action and cannot add a channel twice.
                const restore = Array.from(new Set(before));
                setSubsLocal(restore);
                setSubsStored(restore);
            },
        });
    };

    // Exact, Indian-grouped counts: one subscribe has to be visible in the number,
    // not rounded away like a 120K would be.
    const subsLabel = (c: Channel) => exact(c.subsBase + (subs.includes(c.id) ? 1 : 0));

    const likeVideo = (id: string) => {
        const has = liked.includes(id);
        setLiked(has ? liked.filter((x) => x !== id) : [...liked, id]);
        if (!has && dislikes.includes(id)) setDislikes(dislikes.filter((x) => x !== id));
    };

    const dislikeVideo = (id: string) => {
        const has = dislikes.includes(id);
        setDislikes(has ? dislikes.filter((x) => x !== id) : [...dislikes, id]);
        if (!has && liked.includes(id)) setLiked(liked.filter((x) => x !== id));
    };

    const toggleSavedVideo = (id: string) => {
        const has = savedIds.includes(id);
        const next = has ? savedIds.filter((x) => x !== id) : [...savedIds, id];
        setSavedIds(next);
        writeJSON(SAVED_KEY, next);
        showSnack({ text: has ? t(lang, 'Removed from saved') : t(lang, 'Saved') });
    };

    // Share does both jobs in one tap: the link goes on the clipboard, and where
    // the phone has its own share sheet, that opens too. Both calls have to start
    // inside the tap, so neither is awaited before the other.
    const shareVideo = (id: string, title: string) => {
        const url = `${location.origin}${location.pathname}#video-${id}`;
        const copied = copyText(url);
        const tell = () => copied.then((ok) => showSnack({ text: ok ? t(lang, 'Link copied') : t(lang, 'Could not copy the link') }));
        if (navigator.share) {
            navigator.share({ title, url }).catch(() => { tell(); });
            return;
        }
        tell();
    };

    const videoComments = (id: string): Comment[] => {
        const list = commentsAll[id] ?? [];
        const sorted = [...list].sort((a, b) => (commentSort === 'top' ? b.likes - a.likes : b.at - a.at));
        return sorted;
    };

    const addComment = (videoId: string, text: string) => {
        const list = commentsAll[videoId] ?? [];
        const next: Comment = { id: `c${Date.now().toString(36)}`, text: text.slice(0, 800), at: Date.now(), likes: 0, replies: [] };
        setCommentsAll({ ...commentsAll, [videoId]: [next, ...list] });
    };

    // A short in the endless pool repeats the six catalogue entries with a
    // suffixed id, so likes, comments and reposts are kept against the original.
    const shortBaseId = (id: string) => id.split('~')[0];
    const addShortComment = (shortId: string, text: string) => {
        const key = shortBaseId(shortId);
        const list = commentsAll[key] ?? [];
        const next: Comment = { id: `c${Date.now().toString(36)}`, text: text.slice(0, 800), at: Date.now(), likes: 0, replies: [] };
        setCommentsAll({ ...commentsAll, [key]: [next, ...list] });
    };
    // A repost has to leave something behind that he can go and look at, so it
    // writes a real post into his channel's Community feed. The rail state is
    // read back from that post, so deleting the post there also clears the rail.
    const toggleRepost = (short: Short) => {
        const key = shortBaseId(short.id);
        const id = `rp-${key}`;
        const before = posts;
        if (posts.some((p) => p.id === id)) {
            setPosts(posts.filter((p) => p.id !== id));
            showSnack({ text: t(lang, 'Repost removed'), actionLabel: t(lang, 'Undo'), action: () => setPosts(before) });
            return;
        }
        setPosts([{ id, text: `${t(lang, 'Reposted a short')}: ${short.title}`, at: Date.now() }, ...posts]);
        showSnack({ text: t(lang, 'Reposted to your channel'), actionLabel: t(lang, 'Undo'), action: () => setPosts(before) });
    };
    const shortUrl = (short: Short) => `${location.origin}${location.pathname}#short-${shortBaseId(short.id)}`;
    const copyShortLink = (short: Short) => {
        const url = shortUrl(short);
        const done = () => { closeShortSheetNow(); showSnack({ text: t(lang, 'Link copied') }); };
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(done).catch(done);
        else done();
    };
    const nativeShortShare = (short: Short) => {
        closeShortSheetNow();
        if (navigator.share) navigator.share({ title: short.title, url: shortUrl(short) }).catch(() => {});
        else copyShortLink(short);
    };
    const canNativeShare = typeof navigator !== 'undefined' && !!navigator.share;
    const addReply = (videoId: string, commentId: string, text: string) => {
        const list = commentsAll[videoId] ?? [];
        const next = list.map((c) => c.id === commentId
            ? { ...c, replies: [...c.replies, { id: `r${Date.now().toString(36)}`, text: text.slice(0, 800), at: Date.now(), likes: 0, replies: [] }] }
            : c);
        setCommentsAll({ ...commentsAll, [videoId]: next });
    };

    const likeComment = (videoId: string, commentId: string) => {
        const list = commentsAll[videoId] ?? [];
        const next = list.map((c) => c.id === commentId ? { ...c, liked: !c.liked, likes: c.likes + (c.liked ? -1 : 1) } : c);
        setCommentsAll({ ...commentsAll, [videoId]: next });
    };

    const openChannel = (id: string) => go({ name: 'channel', id });


    // Any channel lookup inside the app goes through here, so the person's own
    // channel always carries their saved name, handle and photo.
    const chan = (id: string): Channel => {
        const base = channelOf(id);
        if (base.id !== OWN_CHANNEL_ID || !channel) return base;
        return {
            ...base,
            name: channel.name?.trim() || base.name,
            handle: channel.handle ? `@${channel.handle}` : base.handle,
            avatar: channel.avatar || undefined,
        };
    };

    const toTop = () => {
        const box = scrollRef.current;
        if (box) box.scrollTo({ top: 0, behavior: 'auto' });
    };

    const openVideo = (id: string) => {
        clearSnack();
        scrollIntent.current = null;
        savedScroll.current = scrollRef.current?.scrollTop ?? 0;
        setOpenId(id);
        setPlaying(false);
        setDescOpen(false);
        toTop();
    };

    const closeVideo = () => back();

    // Previous and next walk the catalogue in the order the feed shows it, on the
    // same watch screen. No new history entry, no new snapshot.
    const watchIndex = openId ? publicVideos.findIndex((v) => v.id === openId) : -1;
    const stepVideo = (delta: number) => {
        if (watchIndex < 0) return;
        const next = publicVideos[watchIndex + delta];
        if (!next) return;
        clearSnack();
        noPushRef.current = true;
        scrollIntent.current = null;
        setOpenId(next.id);
        setPlaying(false);
        setDescOpen(false);
        toTop();
    };

    const goTab = (next: Tab) => {
        clearSnack();
        scrollIntent.current = null;
        // Entering the player: keep the tab he came from and its offset, so
        // Back can return to that exact feed.
        if (next === 'shorts' && tab !== 'shorts') {
            shortsScroll.current = scrollRef.current?.scrollTop ?? 0;
            setShortsFrom(tab);
        }
        setStack([]);
        setRoute({ name: 'main' });
        setTab(next);
        setOpenId(null);
        setShortsOpen(false);
        setSearchOpen(false);
        setQuery('');
        toTop();
    };

    const openShorts = (index: number) => {
        clearSnack();
        savedScroll.current = scrollRef.current?.scrollTop ?? 0;
        if (tab !== 'shorts') { shortsScroll.current = savedScroll.current; setShortsFrom(tab); }
        setShortIndex(index);
        setShortsOpen(true);
        setOpenId(null);
        toTop();
    };

    const stepShort = (delta: number) => {
        const next = Math.max(0, shortIndex + delta);
        if (next >= shortPool.length - 1) growShorts();
        setShortIndex(next);
    };

    const q = query.trim().toLowerCase();
    const matches = useMemo(() => publicVideos.filter((v) => {
        const channel = chan(v.channel);
        if (blocks.some((b) => b.id === v.channel)) return false;
        const inChip = chip === 'All' || v.category === chip;
        const inQuery = !q || v.title.toLowerCase().includes(q) || channel.name.toLowerCase().includes(q) || v.category.toLowerCase().includes(q);
        return inChip && inQuery;
    }), [chip, q, blocks, publicVideos]);

    const openVideoData = openId ? allVideos.find((v) => v.id === openId) ?? null : null;

    const card = (video: Video, index: number) => {
        const channel = chan(video.channel);
        return <article className="dk-card" key={video.id} style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}>
            <button type="button" className="dk-card-thumb" onClick={() => openVideo(video.id)} aria-label={`Play ${video.title}`}>
                <Thumb video={video} />
            </button>
            <div className="dk-card-body">
                <button type="button" className="dk-card-title" onClick={() => openVideo(video.id)}>{video.title}</button>
                <div className="dk-card-meta">
                    <button type="button" className="dk-avatar-btn" onClick={() => openChannel(channel.id)} aria-label={`${channel.name}`}>
                        <Avatar channel={channel} size={32} />
                    </button>
                    <div className="dk-card-lines">
                        <button type="button" className="dk-card-channel" onClick={() => openChannel(channel.id)}>{channel.name}</button>
                        <span className="dk-card-stats">{fmt(video.views)} {t(lang, 'views')} · {videoAge(video)}</span>
                    </div>
                    <SubPill on={subs.includes(channel.id)} onClick={() => toggleSub(channel.id)} lang={lang} compact />
                </div>
            </div>
        </article>;
    };

    // Home feed order: a video from a channel you follow takes the first slot,
    // then the rest fill in between, so subscribing visibly pulls that channel
    // into the feed instead of leaving the order untouched.
    const feedVideos = useMemo(() => {
        // Your own fresh uploads come first, then videos from channels you follow,
        // then everything else.
        const mine = matches.filter((v) => v.isMine);
        const rest = matches.filter((v) => !v.isMine);
        const followed = rest.filter((v) => subs.includes(v.channel));
        const others = rest.filter((v) => !subs.includes(v.channel));
        if (followed.length === 0) return [...mine, ...rest];
        const out: Video[] = [...mine];
        let f = 0;
        let o = 0;
        while (f < followed.length || o < others.length) {
            if (f < followed.length) out.push(followed[f++]);
            if (o < others.length) out.push(others[o++]);
            if (o < others.length && f < followed.length) out.push(others[o++]);
        }
        return out;
    }, [matches, subs]);

    const feed = <div className="dk-grid">{feedVideos.map((video, i) => card(video, i))}</div>;

    const emptyState = (title: string, body: string, action: string, onAction: () => void) => <div className="dk-empty">
        <span className="dk-empty-icon"><Icon name="sparkle" size={26} /></span>
        <p className="dk-empty-title">{title}</p>
        <p className="dk-empty-body">{body}</p>
        <button type="button" className="dk-cta" onClick={onAction}>{action}</button>
    </div>;

    const shortsShelf = <div className="dk-shelf">
        <div className="dk-shelf-head">
            <h2 className="dk-h2">{t(lang, 'Shorts')}</h2>
            <button type="button" className="dk-shelf-btn" onClick={() => openShorts(0)}>{t(lang, 'Open Shorts')} <Icon name="down" size={14} /></button>
        </div>
        <div className="dk-shelf-row">
            {SHORTS.filter((sh) => !blocks.some((b) => b.id === sh.channel)).map((short, i) => <button type="button" key={short.id} className="dk-short-card" onClick={() => openShorts(i)} aria-label={`Play short: ${short.title}`} style={{ background: `linear-gradient(160deg, ${short.g1}, ${short.g2})` }}>
                <span className="dk-short-card-icon"><Icon name={short.icon} size={26} /></span>
                {short.ai && <span className="dk-ai-badge is-short" aria-label="AI generated video">AI</span>}
                <span className="dk-short-card-title">{short.title}</span>
            </button>)}
        </div>
    </div>;

    const homeView = <>
        <div className="dk-chips" role="group" aria-label="Categories">
            {CATEGORIES.map((c) => <button key={c} type="button" className={`dk-chip${chip === c ? ' is-active' : ''}`} aria-pressed={chip === c} onClick={() => setChip(c)}>{t(lang, c)}</button>)}
        </div>
        {!q && shortsShelf}
        {q && <div className="dk-results">
            <span>{lang === 'hi' ? `${matches.length} ${matches.length === 1 ? 'result' : 'results'} “${query.trim()}” ke liye` : `${matches.length} ${matches.length === 1 ? 'result' : 'results'} for “${query.trim()}”`}</span>
            <button type="button" className="dk-linkbtn" onClick={() => setQuery('')}>{t(lang, 'Clear')}</button>
        </div>}
        {matches.length > 0 ? feed : emptyState(t(lang, 'Nothing found'), t(lang, 'Try another word or category.'), t(lang, 'Reset filters'), () => { setQuery(''); setChip('All'); setSearchOpen(false); })}
    </>;

    const subsChannels = CHANNELS.filter((c) => subs.includes(c.id) && !blocks.some((b) => b.id === c.id));
    const subsVideos = publicVideos.filter((v) => subs.includes(v.channel) && !blocks.some((b) => b.id === v.channel));

    const subsView = <>
        <div className="dk-section-head">
            <h2 className="dk-h2">{t(lang, 'Subscribed')}</h2>
            <span className="dk-count">{subsChannels.length} {subsChannels.length === 1 ? t(lang, 'channel') : t(lang, 'channels')}</span>
        </div>
        {subsChannels.length === 0
            ? emptyState(t(lang, 'No channels subscribed yet'), t(lang, 'Tap Subscribe under any video and the channel shows up here.'), t(lang, 'Go to Home'), () => goTab('home'))
            : <>
                <div className="dk-chan-list">
                    {subsChannels.map((c) => <div className="dk-chan" key={c.id}>
                        <Avatar channel={c} size={40} />
                        <div className="dk-chan-lines">
                            <span className="dk-chan-name">{c.name}</span>
                            <span className="dk-chan-meta">{subsLabel(c)} {t(lang, 'subscribers')} · {c.handle}</span>
                        </div>
                        <SubPill on onClick={() => toggleSub(c.id)} lang={lang} compact />
                    </div>)}
                </div>
                <div className="dk-section-head"><h2 className="dk-h2">{t(lang, 'Latest from them')}</h2></div>
                <div className="dk-grid">{subsVideos.map((video, i) => card(video, i))}</div>
            </>}
    </>;

    const meChan = chan(OWN_CHANNEL_ID);
    const channelName = channel?.name?.trim() || meChan.name;
    const channelHandle = channel?.handle ? `@${channel.handle}` : meChan.handle;
    const channelAvatar = channel?.avatar || meChan.avatar || '';
    const youView = <>
        <div className="dk-profile">
            <button type="button" className="dk-profile-avatar" aria-label={t(lang, 'Profile photo')} onClick={(e) => {
                const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
                const bg = channelAvatar
                    ? (channelAvatar.startsWith('linear-gradient') ? '' : channelAvatar)
                    : '';
                setAvView({
                    img: bg,
                    grad: bg ? '' : (channelAvatar.startsWith('linear-gradient') ? channelAvatar : `linear-gradient(135deg, ${meChan.g1}, ${meChan.g2})`),
                    initials: meChan.initials,
                    rect: { x: box.x, y: box.y, w: box.width, h: box.height },
                });
            }} style={channelAvatar
                ? (channelAvatar.startsWith('linear-gradient')
                    ? { background: channelAvatar }
                    : { backgroundImage: `url(${channelAvatar})`, backgroundSize: 'cover', backgroundPosition: 'center', color: 'transparent' })
                : { backgroundImage: `linear-gradient(135deg, ${meChan.g1}, ${meChan.g2})`, color: '#fff' }}>{channelAvatar ? '' : meChan.initials}</button>
            <div className="dk-profile-lines">
                <span className="dk-profile-name">{channelName}</span>
                <span className="dk-profile-handle">{channelHandle}{channel?.category ? ` · ${channel.category}` : ' · Design preview'}</span>
            </div>
        </div>
        <div className="dk-action-list">
            <button type="button" className="dk-action-row" onClick={() => go({ name: 'channel', id: OWN_CHANNEL_ID })}>
                <span className="dk-action-icon"><Icon name="user" size={19} /></span>
                <span className="dk-action-main">
                    <span className="dk-action-title">{t(lang, 'Your channel')}</span>
                    <span className="dk-action-sub">{t(lang, 'Your videos, posts and community in one place')}</span>
                </span>
                <span className="dk-action-chev"><Icon name="back" size={16} /></span>
            </button>
            <button type="button" className="dk-action-row" onClick={() => go({ name: 'analytics' })}>
                <span className="dk-action-icon"><Icon name="chart" size={19} /></span>
                <span className="dk-action-main">
                    <span className="dk-action-title">{t(lang, 'Analytics')}</span>
                    <span className="dk-action-sub">{t(lang, 'Views, watch time, subscribers, top videos')}</span>
                </span>
                <span className="dk-action-chev"><Icon name="back" size={16} /></span>
            </button>
        </div>
        <div className="dk-you-cards">
            <button type="button" className="dk-you-box" onClick={() => go({ name: 'upload' })}>
                <span className="dk-you-ico dk-you-ico--up" aria-hidden="true"><Icon name="plus" size={26} /></span>
                <span className="dk-you-lbl">{t(lang, 'Upload video')}</span>
            </button>
            <button type="button" className="dk-you-box" onClick={() => go({ name: 'saved' })}>
                <span className="dk-you-ico" aria-hidden="true"><Icon name="bookmark" size={23} /></span>
                <span className="dk-you-lbl">{t(lang, 'Saved')}</span>
            </button>
            <div className="dk-stat"><span className="dk-stat-n">{subs.length}</span><span className="dk-stat-l">{t(lang, 'Subscribed count')}</span></div>
            <div className="dk-stat"><span className="dk-stat-n">{liked.length}</span><span className="dk-stat-l">{t(lang, 'Liked')}</span></div>
            <div className="dk-stat"><span className="dk-stat-n">{allVideos.filter((v) => v.channel === OWN_CHANNEL_ID).length}</span><span className="dk-stat-l">{t(lang, 'Your videos')}</span></div>
        </div>
        <h2 className="dk-set-h">{t(lang, 'Rules and help')}</h2>
        <div className="dk-action-list">
            {(['terms', 'privacy', 'guidelines', 'copyright', 'ai'] as const).map((id) => <button key={id} type="button" className="dk-action-row" onClick={() => go({ name: 'legal', docId: id })}>
                <span className="dk-action-icon"><Icon name="book" size={18} /></span>
                <span className="dk-action-main">
                    <span className="dk-action-title">{t(lang, ({ terms: 'Terms', privacy: 'Privacy', guidelines: 'Guidelines', copyright: 'Copyright', ai: 'AI rules' } as Record<string, string>)[id])}</span>
                </span>
                <span className="dk-action-chev"><Icon name="back" size={16} /></span>
            </button>)}
            <button type="button" className="dk-action-row" onClick={() => go({ name: 'grievance' })}>
                <span className="dk-action-icon"><Icon name="sparkle" size={18} /></span>
                <span className="dk-action-main">
                    <span className="dk-action-title">{t(lang, 'Grievance')}</span>
                    <span className="dk-action-sub">{lang === 'hi' ? '24 घंटे में जवाब, 7 दिन में हल' : 'Reply in 24 hours, resolved in 7 days'}</span>
                </span>
                <span className="dk-action-chev"><Icon name="back" size={16} /></span>
            </button>
        </div>
    </>;

    const savedVideos = allVideos.filter((v) => savedIds.includes(v.id));
    const savedView = <div className="dk-edit">
        <div className="dk-edit-top">
            <button type="button" className="dk-edit-back" onClick={back} aria-label={t(lang, 'Back')}><Icon name="back" size={18} /></button>
            <span className="dk-edit-title">{t(lang, 'Saved videos')}</span>
        </div>
        <div className="dk-edit-body">
            {savedVideos.length === 0
                ? emptyState(t(lang, 'No saved videos yet'), t(lang, 'Tap Save in a video menu and it shows up here.'), t(lang, 'Go to Home'), () => { goTab('home'); })
                : <div className="dk-next">
                    {savedVideos.map((v) => <div className="dk-saved-row" key={v.id}>
                        <button type="button" className="dk-next-row dk-saved-open" onClick={() => { pushSnap(); setRoute({ name: 'main' }); openVideo(v.id); }}>
                            <span className="dk-next-thumb"><Thumb video={v} /></span>
                            <span className="dk-next-lines">
                                <span className="dk-next-title">{v.title}</span>
                                <span className="dk-next-meta">{chan(v.channel).name} · {fmt(v.views)} {t(lang, 'views')}</span>
                            </span>
                        </button>
                        <button type="button" className="dk-btn-ghost dk-btn-sm" onClick={() => toggleSaved(v.id)}>{lang === 'hi' ? 'हटाएँ' : 'Remove'}</button>
                    </div>)}
                </div>}
        </div>
    </div>;

    const currentShort = shortPool[Math.min(shortIndex, shortPool.length - 1)];
    const shortChannel = chan(currentShort.channel);
    const shortKey = shortBaseId(currentShort.id);
    const shortLiked = liked.includes(shortKey);
    const shortComments = [...(commentsAll[shortKey] ?? []), ...(SHORT_COMMENT_SEED[shortKey] ?? [])];
    const shortReposted = posts.some((p) => p.id === `rp-${shortKey}`);
    // A swipe that just moved the feed must not also count as a tap on whatever
    // it started on.
    const justSwiped = () => Date.now() - swipeAt.current < 350;

    const shortsView = <div className="dk-shorts">
        <div className="dk-shorts-head">
            <button type="button" className="dk-back" onClick={() => back()}><Icon name="back" size={18} /><span>{t(lang, 'Back')}</span></button>
        </div>
        <div
            className="dk-short"
            style={{ background: `linear-gradient(160deg, ${currentShort.g1}, ${currentShort.g2})` }}
            onTouchStart={(e) => { touchY.current = e.touches[0].clientY; }}
            onTouchEnd={(e) => {
                const start = touchY.current;
                touchY.current = null;
                if (start === null) return;
                const dy = e.changedTouches[0].clientY - start;
                if (Math.abs(dy) < 40) return;
                swipeAt.current = Date.now();
                stepShort(dy < 0 ? 1 : -1);
            }}
            onKeyDown={(e) => { if (e.key === 'ArrowDown') stepShort(1); if (e.key === 'ArrowUp') stepShort(-1); }}
            tabIndex={0}
            role="group"
            aria-label={currentShort.title}
        >
            <span className="dk-short-icon"><Icon name={currentShort.icon} size={76} /></span>
            <div className="dk-rail" role="group" aria-label={t(lang, 'Short actions')}>
                <button type="button" className={`dk-rail-btn${shortLiked ? ' is-on' : ''}`} aria-pressed={shortLiked} aria-label={t(lang, 'Like')}
                    onClick={() => { if (justSwiped()) return; setLiked(shortLiked ? liked.filter((l) => l !== shortKey) : [...liked, shortKey]); }}>
                    <span className="dk-rail-disc"><Icon name="thumbUp" size={21} filled={shortLiked} /></span>
                    <span className="dk-rail-num">{exact(currentShort.likes + (shortLiked ? 1 : 0))}</span>
                </button>
                <button type="button" className="dk-rail-btn" aria-label={t(lang, 'Comments')}
                    onClick={() => { if (justSwiped()) return; setShortSheet('comment'); }}>
                    <span className="dk-rail-disc"><Icon name="comment" size={21} /></span>
                    <span className="dk-rail-num">{exact(shortComments.length)}</span>
                </button>
                <button type="button" className="dk-rail-btn" aria-label={t(lang, 'Share')}
                    onClick={() => { if (justSwiped()) return; setShortSheet('share'); }}>
                    <span className="dk-rail-disc"><Icon name="share" size={21} /></span>
                    <span className="dk-rail-num">{t(lang, 'Share')}</span>
                </button>
                <button type="button" className={`dk-rail-btn${shortReposted ? ' is-on' : ''}`} aria-pressed={shortReposted} aria-label={t(lang, 'Repost')}
                    onClick={() => { if (justSwiped()) return; toggleRepost(currentShort); }}>
                    <span className="dk-rail-disc"><Icon name="repeat" size={21} /></span>
                    <span className="dk-rail-num">{shortReposted ? t(lang, 'Reposted') : t(lang, 'Repost')}</span>
                </button>
            </div>
            {currentShort.ai && <span className="dk-ai-chip is-short">{t(lang, 'AI-generated video')}</span>}
            <div className="dk-short-overlay">
                <div className="dk-short-chan">
                    <Avatar channel={shortChannel} size={32} />
                    <span className="dk-short-chan-name">{shortChannel.name}</span>
                    <SubPill on={subs.includes(shortChannel.id)} onClick={() => toggleSub(shortChannel.id)} lang={lang} compact />
                </div>
                <p className="dk-short-title">{currentShort.title}</p>
            </div>
        </div>
        <p className="dk-note dk-center">{t(lang, 'Swipe up or down.')}</p>
    </div>;

    const detail = openVideoData ? (() => {
        const c = chan(openVideoData.channel);
        const vidComments = videoComments(openVideoData.id);
        const related: RelatedItem[] = publicVideos
            .filter((v) => v.id !== openVideoData.id && !blocks.some((b) => b.id === v.channel))
            .slice(0, 6)
            .map((v) => ({
                id: v.id,
                title: v.title,
                channelName: chan(v.channel).name,
                views: v.views,
                ageLabel: videoAge(v),
                thumb: v.thumb,
                g1: v.g1,
                g2: v.g2,
                dur: v.dur,
            }));
        const baseLikes = Math.round(openVideoData.views / 100);
        return <VideoScreen
            lang={lang}
            video={{
                id: openVideoData.id,
                title: openVideoData.title,
                views: openVideoData.views,
                ageLabel: videoAge(openVideoData),
                dateLabel: videoAge(openVideoData),
                dur: openVideoData.dur,
                desc: openVideoData.desc,
                full: FULL_DESC[openVideoData.id],
                category: t(lang, openVideoData.category),
                channel: openVideoData.channel,
                g1: openVideoData.g1,
                g2: openVideoData.g2,
                ai: openVideoData.ai,
                thumb: openVideoData.thumb,
                // Catalogue videos have no upload behind them, so they play the sample
                // clip instead of a dead player.
                blobUrl: openVideoData.blobId ? blobUrls[openVideoData.blobId] ?? null : SAMPLE_VIDEO_SRC,
                isMine: !!openVideoData.isMine,
            }}
            channel={{
                id: c.id,
                name: c.name,
                handle: c.handle,
                initials: c.initials,
                g1: c.g1,
                g2: c.g2,
                avatar: c.avatar,
                subs: subsLabel(c),
                videoCount: allVideos.filter((v) => v.channel === c.id).length,
            }}
            subscribed={subs.includes(c.id)}
            onSubscribe={() => toggleSub(c.id)}
            liked={liked.includes(openVideoData.id)}
            likeCount={baseLikes + (liked.includes(openVideoData.id) ? 1 : 0)}
            onLike={() => likeVideo(openVideoData.id)}
            saved={savedIds.includes(openVideoData.id)}
            onSave={() => toggleSavedVideo(openVideoData.id)}
            onShare={() => shareVideo(openVideoData.id, openVideoData.title)}
            canNativeShare={typeof navigator !== 'undefined' && !!navigator.share}
            onNativeShare={() => shareVideo(openVideoData.id, openVideoData.title)}
            onBack={closeVideo}
            onOpenChannel={() => openChannel(c.id)}
            comments={vidComments}
            commentSort={commentSort}
            onSort={setCommentSort}
            onComment={(text) => addComment(openVideoData.id, text)}
            onReply={(commentId, text) => addReply(openVideoData.id, commentId, text)}
            onLikeComment={(commentId) => likeComment(openVideoData.id, commentId)}
            related={related}
            onOpenRelated={(id) => openVideo(id)}
            autoplay={autoplay}
            onAutoplay={setAutoplay}
            onMore={() => setMenuOpen(true)}
            onPrev={() => stepVideo(-1)}
            onNext={() => stepVideo(1)}
            canPrev={watchIndex > 0}
            canNext={watchIndex >= 0 && watchIndex < publicVideos.length - 1}
            showSnack={showSnack}
        />;
    })() : null;

    // The enlarged photo grows out of the avatar he tapped and shrinks back into
    // it, so it never appears as a cropped card. The overlay is portalled to the
    // page body: nothing in the app can clip it.
    const avStyle = (view: { img: string; grad: string; rect?: { x: number; y: number; w: number; h: number } }) => {
        const size = Math.min(Math.round(window.innerWidth * 0.68), 300);
        const r = view.rect;
        const geom: Record<string, string | number> = { width: size, height: size };
        if (r) {
            geom['--ax'] = `${Math.round(r.x + r.w / 2 - window.innerWidth / 2)}px`;
            geom['--ay'] = `${Math.round(r.y + r.h / 2 - window.innerHeight / 2)}px`;
            geom['--as'] = r.w / size;
        }
        if (view.img) return { ...geom, backgroundImage: `url(${view.img})` } as React.CSSProperties;
        return { ...geom, background: view.grad || 'linear-gradient(135deg, #ff3d5a, #ff9d3d)' } as React.CSSProperties;
    };

    return <FileCard>
        <div
            className="dk"
            data-theme={theme}
            aria-hidden={ageRecord === null ? true : undefined}
            ref={topRef}
            onMouseDown={(e) => { if ((e.target as HTMLElement).closest('button')) e.preventDefault(); }}
            onClickCapture={(e) => {
                const target = e.target as HTMLElement;
                // The photo picker in the edit screen is an upload control, not a picture.
                if (!target || target.closest('.dk-avatar-pick')) return;
                const el = target.closest<HTMLElement>('.dk-avatar,.dk-channel-avatar,.dk-profile-avatar,.dk-notif-av,.dk-post-avatar');
                if (!el) return;
                // The You-tab profile photo is its own button and knows the right
                // initials to fall back to, so let it handle its own tap.
                if (el.classList.contains('dk-profile-avatar')) return;
                const bg = window.getComputedStyle(el).backgroundImage || '';
                const url = /url\("?([^")]+)"?\)/.exec(bg);
                const box = el.getBoundingClientRect();
                setAvView({
                    img: url ? url[1] : '',
                    grad: bg.includes('gradient') ? bg : '',
                    initials: (el.textContent || '').trim().slice(0, 4),
                    rect: { x: box.x, y: box.y, w: box.width, h: box.height },
                });
                e.preventDefault();
                e.stopPropagation();
            }}
        >
          <div className="dk-screen">
            {!shortsOpen && tab !== 'shorts' && route.name === 'main' && !openId && <header className="dk-top">
                {searchOpen ? <div className="dk-searchbar">
                    <Icon name="search" size={18} />
                    <input
                        className="dk-search-input"
                        value={query}
                        autoFocus
                        placeholder={t(lang, 'Search videos and channels')}
                        aria-label={t(lang, 'Search videos and channels')}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') setTab('home'); }}
                    />
                    <button type="button" className="dk-iconbtn" aria-label={t(lang, 'Close search')} onClick={() => { setSearchOpen(false); setQuery(''); }}><Icon name="close" size={18} /></button>
                </div> : <>
                    <div className="dk-brand">
                        <span className="dk-logo"><Icon name="play" size={15} /></span>
                        <span className="dk-wordmark">{APP_NAME}</span>
                    </div>
                    <div className="dk-top-actions">
                        {tab === 'you' && <button type="button" className="dk-iconbtn" aria-label={t(lang, 'Settings')} onClick={() => go({ name: 'settings' })}><Icon name="gear" size={21} /></button>}
                        <button type="button" className={`dk-iconbtn is-bell${notifUnread > 0 ? ' has-unread' : ''}`} aria-label={t(lang, 'Notifications')} onClick={() => go({ name: 'notif' })}><Icon name="bell" size={21} />{notifUnread > 0 && <span className="dk-bell-dot" aria-hidden="true" />}</button>
                        <button type="button" className="dk-iconbtn" aria-label={t(lang, 'Search')} onClick={() => setSearchOpen(true)}><Icon name="search" size={21} /></button>
                    </div>
                </>}
            </header>}

            {route.name === 'settings' ? <SettingsScreen
                lang={lang} onLang={setLang} onBack={back} onGo={openSetting}
                theme={theme} onTheme={chooseTheme}
            /> : route.name === 'edit' ? <ChannelScreen
                lang={lang}
                profile={channel ?? { ...EMPTY_CHANNEL, name: chan(OWN_CHANNEL_ID).name, handle: chan(OWN_CHANNEL_ID).handle.replace(/^@/, ''), description: '' }}
                creating={!channel && route.from !== 'channel'}
                onSave={(next) => {
                    saveChannel({ ...next, madeForKids: next.madeForKids || 'no' });
                    if (route.from === 'channel') go({ name: 'channel', id: OWN_CHANNEL_ID });
                }}
                onCancel={back}
                showSnack={showSnack}
            /> : route.name === 'notif' ? <NotificationsScreen
                lang={lang}
                items={notifItems}
                readIds={notifRead}
                onMarkRead={(id) => { if (!notifRead.includes(id)) setNotifRead([...notifRead, id]); }}
                onMarkAllRead={() => setNotifRead(notifItems.map((n) => n.id))}
                onClearAll={() => { setNotifCleared(notifItems.map((n) => n.id)); setNotifRead([]); }}
                onBack={back}
            /> : route.name === 'analytics' ? <AnalyticsScreen
                lang={lang}
                videos={allVideos.map((v) => ({ id: v.id, title: v.title, dur: v.dur, views: v.views, g1: v.g1, g2: v.g2 }))}
                onBack={back}
                onOpenVideo={(id) => { pushSnap(); setRoute({ name: 'main' }); openVideo(id); }}
                dislikeTotal={allVideos.filter((v) => v.channel === OWN_CHANNEL_ID).reduce((sum, v) => sum + Math.round(v.views / 220) + (dislikes.includes(v.id) ? 1 : 0), 0)}
            /> : route.name === 'legal' ? <LegalScreen
                docId={route.docId} lang={lang} onLang={setLang} onBack={back}
            /> : route.name === 'grievance' ? <GrievanceScreen
                lang={lang} onLang={setLang} onBack={back} preset={route.preset}
            /> : route.name === 'officer' ? <OfficerScreen lang={lang} onLang={setLang} onBack={back} />
            : route.name === 'gac' ? <GacScreen lang={lang} onLang={setLang} onBack={back} />
            : route.name === 'consent' ? <ConsentScreen lang={lang} onLang={setLang} onBack={back} />
            : route.name === 'download' ? <DownloadScreen lang={lang} onLang={setLang} onBack={back} />
            : route.name === 'blocked' ? <BlockedScreen lang={lang} onLang={setLang} onBack={back} onChange={() => setBlocks(readJSON<BlockRecord[]>(BLOCKS_KEY, []))} avatarFor={chan} />
            : route.name === 'delete' ? <DeleteScreen lang={lang} onLang={setLang} onBack={back} onDeleted={() => {
                    // Empty the screen first so nothing on it still shows his data,
                    // then wipe the storage and the video files themselves.
                    setChannelLocal(null);
                    setChannelStored(null);
                    setSubsLocal([]);
                    setSubsStored([]);
                    setBlocks([]);
                    setLiked([]);
                    setDislikes([]);
                    setSavedIds([]);
                    setCommentsAll({});
                    setPosts([]);
                    setUploads([]);
                    setBlobUrls({});
                    setNotifRead([]);
                    setNotifCleared([]);
                    window.setTimeout(() => {
                        void wipeAccount().then(() => { setUploads(readRecords()); setBlobUrls({}); });
                    }, 0);
                }} />
            : route.name === 'channel' ? (() => {
                const c = chan(route.id);
                const chVideos = allVideos.filter((v) => v.channel === c.id && (v.visibility ? (v.visibility !== 'private' || !!v.isMine) : true));
                const chShorts: ChannelShort[] = SHORTS.filter((sh) => sh.channel === c.id).map((sh) => ({ id: sh.id, title: sh.title, g1: sh.g1, g2: sh.g2, ai: sh.ai }));
                const cards: ChannelVideo[] = chVideos.map((v) => ({ id: v.id, title: v.title, views: v.views, ageLabel: videoAge(v), dur: v.dur, thumb: v.thumb, g1: v.g1, g2: v.g2 }));
                return <ChannelPage
                    lang={lang}
                    channel={{
                        id: c.id,
                        name: c.name,
                        handle: c.handle,
                        initials: c.initials,
                        g1: c.g1,
                        g2: c.g2,
                        avatar: c.avatar,
                        banner: c.id === OWN_CHANNEL_ID ? (channel?.banner || undefined) : undefined,
                        subs: subsLabel(c),
                        videoCount: chVideos.length,
                        description: c.id === OWN_CHANNEL_ID ? (channel?.description || '') : t(lang, 'Tech reviews, tips and study videos, made in India.'),
                        joined: c.id === OWN_CHANNEL_ID && channel?.createdAt ? String(channel.createdAt) : 'Dec 2026',
                        totalViews: chVideos.reduce((sum, v) => sum + v.views, 0),
                    }}
                    subscribed={subs.includes(c.id)}
                    onSubscribe={() => toggleSub(c.id)}
                    onShare={() => copyLink(c.id, 'channel')}
                    onEdit={() => go({ name: 'edit', from: 'channel' })}
                    onBack={back}
                    videos={cards}
                    shorts={chShorts}
                    onOpenVideo={(id) => { pushSnap(); setRoute({ name: 'main' }); openVideo(id); }}
                    onOpenShort={() => { pushSnap(); setRoute({ name: 'main' }); setTab('shorts'); setShortsOpen(true); }}
                    showSnack={showSnack}
                    isMine={c.id === OWN_CHANNEL_ID}
                    posts={c.id === OWN_CHANNEL_ID ? posts : []}
                    onPost={addPost}
                    onDeletePost={deletePost}
                />;
            })()
            : route.name === 'saved' ? savedView
            : route.name === 'report' ? <ReportScreen lang={lang} onLang={setLang} onBack={back} target={route.target} />
            : route.name === 'upload' ? <UploadScreen
                lang={lang}
                onLang={setLang}
                onBack={back}
                channelName={channelName}
                onUploaded={(rec) => {
                    setUploads(readRecords());
                    showSnack({
                        text: t(lang, 'Uploaded'),
                        actionLabel: t(lang, 'Watch'),
                        action: () => { pushSnap(); setRoute({ name: 'main' }); openVideo(rec.id); },
                    });
                }}
            />
            : <div className={`dk-scroll${shortsOpen || tab === 'shorts' ? " is-fixed" : ""}`} ref={scrollRef}>
            <main className={`dk-main${openVideoData ? ' is-watch' : ''}`}>
                {openVideoData ? detail : shortsOpen || tab === 'shorts' ? shortsView : tab === 'home' ? homeView : tab === 'subs' ? subsView : youView}
            </main>

            <footer className="dk-foot">{t(lang, 'Design preview · videos are placeholders, real hosting comes later')}</footer>
            </div>}

            {route.name === 'main' && <nav className="dk-bottomnav" role="tablist" aria-label={t(lang, 'Sections')}>
                {([['home', 'Home', 'home'], ['shorts', 'Shorts', 'shorts'], ['subs', 'Subscribed', 'bell'], ['you', 'You', 'user']] as [Tab, string, IconName][]).map(([id, label, icon]) => {
                    const active = id === 'shorts' ? (tab === 'shorts' || shortsOpen) : (tab === id && !shortsOpen);
                    return <button key={id} type="button" role="tab" aria-selected={active} className={`dk-navbtn${active ? ' is-active' : ''}`} onClick={() => goTab(id)}>
                        <Icon name={icon} size={22} />
                        {/* Nav labels stay English in both languages, the way YouTube does it. */}
                        <span>{label}</span>
                    </button>;
                })}
            </nav>}
          </div>

          {ageRecord === null && <AgeGate lang={lang} onLang={setLang} onAnswer={(answer) => {
              const rec = { answeredAt: istNow(), answer, version: '2026-12-20' };
              writeJSON(AGE_KEY, rec);
              setAgeRecord(rec);
          }} />}

          {menuOpen && openVideoData && <div className="dk-sheet-wrap" role="presentation" onClick={() => setMenuOpen(false)}>
              <div className="dk-sheet" role="menu" aria-label={t(lang, 'Video options')} onClick={(e) => e.stopPropagation()}>
                  <span className="dk-sheet-grip" aria-hidden="true" />
                  <button type="button" role="menuitem" className="dk-sheet-item" onClick={() => { const t = { type: 'video' as const, id: openVideoData.id, title: openVideoData.title }; setMenuOpen(false); go({ name: 'report', target: t }); }}>
                      <Icon name="close" size={17} /><span>{t(lang, 'Report')}</span>
                  </button>
                  <button type="button" role="menuitem" className="dk-sheet-item" onClick={() => blockChannel(openVideoData.channel)}>
                      <Icon name="user" size={17} /><span>{t(lang, 'Block channel')}</span>
                  </button>
                  <button type="button" role="menuitem" className="dk-sheet-item" onClick={() => copyLink(openVideoData.id)}>
                      <Icon name="search" size={17} /><span>{t(lang, 'Copy link')}</span>
                  </button>
                  <button type="button" role="menuitem" className="dk-sheet-item" onClick={() => toggleSaved(openVideoData.id)}>
                      <Icon name="check" size={17} /><span>{savedIds.includes(openVideoData.id) ? t(lang, 'Remove from saved') : t(lang, 'Save')}</span>
                  </button>
                  <button type="button" role="menuitem" className="dk-sheet-item is-cancel" onClick={() => setMenuOpen(false)}>{t(lang, 'Cancel')}</button>
              </div>
          </div>}

          {shortSheet === 'comment' && <div className="dk-sheet-wrap" role="presentation" onClick={closeShortSheet}>
              <div className="dk-sheet dk-sheet-tall" role="dialog" aria-modal="true" aria-label={t(lang, 'Comments')} onClick={(e) => e.stopPropagation()}>
                  <span className="dk-sheet-grip" aria-hidden="true" />
                  <div className="dk-sheet-head">
                      <h2 className="dk-sheet-title">{shortComments.length} {shortComments.length === 1 ? t(lang, 'comment') : t(lang, 'comments')}</h2>
                      <button type="button" className="dk-sheet-x" aria-label={t(lang, 'Close')} onClick={closeShortSheet}><Icon name="close" size={18} /></button>
                  </div>
                  <div className="dk-sheet-body">
                      <div className="dk-comment-add">
                          <textarea className="dk-input dk-textarea" rows={2} value={shortDraft} maxLength={800} placeholder={t(lang, 'Add a comment')} aria-label={t(lang, 'Add a comment')} onChange={(e) => setShortDraft(e.target.value)} />
                          <div className="dk-comment-add-row">
                              <button type="button" className="dk-btn-primary dk-btn-sm" disabled={!shortDraft.trim()} onClick={() => { addShortComment(currentShort.id, shortDraft.trim()); setShortDraft(''); }}>{t(lang, 'Post')}</button>
                          </div>
                      </div>
                      {shortComments.length === 0
                          ? <p className="dk-empty-body">{t(lang, 'No comments yet. Be the first one.')}</p>
                          : <div className="dk-comments">{shortComments.map((c) => <div className="dk-comment" key={c.id}>
                              <span className="dk-comment-avatar" aria-hidden="true">{lang === 'hi' ? 'आ' : 'Y'}</span>
                              <div className="dk-comment-body">
                                  <p className="dk-comment-meta">{new Date(c.at).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN')}</p>
                                  <p className="dk-comment-text">{c.text}</p>
                              </div>
                          </div>)}</div>}
                  </div>
              </div>
          </div>}

          {shortSheet === 'share' && <div className="dk-sheet-wrap" role="presentation" onClick={closeShortSheet}>
              <div className="dk-sheet" role="dialog" aria-modal="true" aria-label={t(lang, 'Share')} onClick={(e) => e.stopPropagation()}>
                  <span className="dk-sheet-grip" aria-hidden="true" />
                  <div className="dk-sheet-head">
                      <h2 className="dk-sheet-title">{t(lang, 'Share')}</h2>
                      <button type="button" className="dk-sheet-x" aria-label={t(lang, 'Close')} onClick={closeShortSheet}><Icon name="close" size={18} /></button>
                  </div>
                  <button type="button" role="menuitem" className="dk-sheet-item" onClick={() => copyShortLink(currentShort)}><Icon name="link" size={17} /><span>{t(lang, 'Copy link')}</span></button>
                  {canNativeShare && <button type="button" role="menuitem" className="dk-sheet-item" onClick={() => nativeShortShare(currentShort)}><Icon name="share" size={17} /><span>{t(lang, 'Share via…')}</span></button>}
                  <button type="button" role="menuitem" className="dk-sheet-item is-cancel" onClick={closeShortSheet}>{t(lang, 'Cancel')}</button>
              </div>
          </div>}

          {avView && createPortal(<div className="dk-avview" role="dialog" aria-modal="true" aria-label={t(lang, 'Profile photo')} onClick={closeOverlay}>
              <button type="button" className="dk-avview-close" aria-label={t(lang, 'Close')} onClick={(e) => { e.stopPropagation(); closeOverlay(); }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
              <span className={`dk-avview-img${avIn ? ' is-in' : ''}`} style={avStyle(avView)} aria-hidden="true">{avView.img ? '' : avView.initials}</span>
          </div>, document.body)}

          {snack && <div className="dk-snack" role="status" key={snack.id}>
              <span className="dk-snack-text">{snack.text}</span>
              {snack.actionLabel && <button type="button" className="dk-snack-btn" onClick={() => { const run = snack.action; clearSnack(); run?.(); }}>{snack.actionLabel}</button>}
          </div>}
        </div>
    </FileCard>;
}
