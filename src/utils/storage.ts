import { AudioSettings, LibraryBucket, UserLibraryState } from '../types/learning';
import {
  DEFAULT_AUDIO_SETTINGS,
  DEFAULT_MASTERY_SETTINGS,
  DEFAULT_USER_LIBRARY,
  sanitizeUserLibrary,
} from '../storage/migrations';

export const LIBRARY_STORAGE_KEY = 'portugues_autodidata_library_v1';

export const DEFAULT_LIBRARY_STATE: UserLibraryState = {
  ...DEFAULT_USER_LIBRARY,
  audioSettings: { ...DEFAULT_AUDIO_SETTINGS },
  masterySettings: { ...DEFAULT_MASTERY_SETTINGS },
};

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function getSafeStorage(customStorage?: StorageLike): StorageLike | null {
  if (customStorage) return customStorage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function sanitizeLibraryState(raw: unknown): UserLibraryState {
  return sanitizeUserLibrary(raw);
}

export function loadLibraryState(customStorage?: StorageLike): UserLibraryState {
  const storage = getSafeStorage(customStorage);
  if (!storage) return sanitizeLibraryState(null);
  try {
    const raw = storage.getItem(LIBRARY_STORAGE_KEY);
    if (!raw) return sanitizeLibraryState(null);
    return sanitizeLibraryState(JSON.parse(raw));
  } catch {
    return sanitizeLibraryState(null);
  }
}

export function saveLibraryState(state: UserLibraryState, customStorage?: StorageLike): void {
  const storage = getSafeStorage(customStorage);
  if (!storage) return;
  try {
    storage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function toggleBucketItem(
  state: UserLibraryState,
  bucket: LibraryBucket,
  itemId: string
): UserLibraryState {
  const current = state[bucket];
  const exists = current.includes(itemId);
  const nextList = exists ? current.filter((id) => id !== itemId) : [itemId, ...current];
  return {
    ...state,
    [bucket]: nextList,
  };
}

export function isItemInBucket(
  state: UserLibraryState,
  bucket: LibraryBucket,
  itemId: string
): boolean {
  return state[bucket].includes(itemId);
}

export function updateLibraryAudioSettings(
  state: UserLibraryState,
  patch: Partial<AudioSettings>
): UserLibraryState {
  return {
    ...state,
    audioSettings: {
      ...state.audioSettings,
      ...patch,
    },
  };
}
