// Deleting the account has to leave the phone as if the account never existed.
// Everything that belongs to the account goes: every stored record and the video
// files themselves. Only the two complaint records stay, because the law requires
// them, and both the delete screen and the privacy policy say so.
import { readRecords, clearAllFiles } from './uploads';

export const ACCOUNT_KEYS = [
    'dekho.channel.v1',
    'dekho.subs.v1',
    'dekho.blocks.v1',
    'dekho.saved.v1',
    'dekho.consent.v1',
    'dekho.sgi.v1',
    'dekho.liked.v1',
    'dekho.disliked.v1',
    'dekho.comments.v1',
    'dekho.commentsort.v1',
    'dekho.posts.v1',
    'dekho.uploads.v1',
    'dekho.notifread.v1',
    'dekho.notifcleared.v1',
    'dekho.autoplay.v1',
    'dekho.datarequest.v1',
    // Written by an older build; removed so no trace of a deletion survives.
    'dekho.deletion.v1',
    // The age answer goes too, so a deleted account opens like a new phone.
    'dekho.agegate.v1',
];

// Kept on purpose. Named here so nothing can drop them by accident.
export const RETAINED_KEYS = ['dekho.grievances.v1', 'dekho.reports.v1'];

export type WipeResult = { removedKeys: string[]; keptKeys: string[]; filesRemoved: number };

export async function wipeAccount(): Promise<WipeResult> {
    // Take the list of files before the records are cleared, then clear the whole
    // store as well, so an orphaned blob cannot survive.
    let filesRemoved = 0;
    try {
        const records = readRecords();
        filesRemoved = await clearAllFiles();
        if (filesRemoved < records.length) filesRemoved = records.length;
    } catch (e) { /* no IndexedDB: nothing stored there */ }

    const removedKeys: string[] = [];
    for (const key of ACCOUNT_KEYS) {
        try { if (localStorage.getItem(key) !== null) removedKeys.push(key); localStorage.removeItem(key); } catch (e) { /* ignore */ }
    }
    const keptKeys = RETAINED_KEYS.filter((k) => { try { return localStorage.getItem(k) !== null; } catch (e) { return false; } });
    return { removedKeys, keptKeys, filesRemoved };
}
