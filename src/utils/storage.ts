import { AppState } from '../types';
import { buildDefaultFarmState, normalizeFarmState } from '../data/farmData';
import { getTodayStr } from './date';

export const STORAGE_KEY = 'newel_app_state_v1';

/** Build a clean default AppState initialized around today's date. */
export function buildDefaultState(): AppState {
  const today = getTodayStr();
  return {
    version: 1,
    settings: {
      theme: 'light',
      autoSpeak: true,
      ttsAccent: 'en-US',
      ttsRate: 1,
      startDate: today,
      dailyVocabGoal: 15,
      showDragon: false,
      companionCharacter: 'shin',
    },
    vocabProgress: {},
    customWords: [],
    readingProgress: {},
    activityLog: {},
    farm: buildDefaultFarmState(),
  };
}

function isObj(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

/** Normalize an untrusted or partial state object into a complete AppState. */
export function normalizeAppState(parsed: Partial<AppState> | null | undefined): AppState {
  const base = buildDefaultState();
  if (!parsed || typeof parsed !== 'object') {
    return base;
  }

  const rawSettings: Record<string, unknown> = isObj(parsed.settings) ? parsed.settings : {};
  const companionCharacter =
    rawSettings['companionCharacter'] === 'doraemon' ? 'doraemon' : 'shin';

  return {
    version: typeof parsed.version === 'number' ? parsed.version : base.version,
    settings: {
      ...base.settings,
      ...rawSettings,
      companionCharacter,
    },
    vocabProgress: isObj(parsed.vocabProgress) ? parsed.vocabProgress : {},
    customWords: Array.isArray(parsed.customWords) ? parsed.customWords : [],
    readingProgress: isObj(parsed.readingProgress) ? parsed.readingProgress : {},
    activityLog: isObj(parsed.activityLog) ? parsed.activityLog : {},
    farm: normalizeFarmState(parsed.farm),
  };
}

/** Load AppState from localStorage. */
export function loadLocalState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildDefaultState();
    return normalizeAppState(JSON.parse(raw) as Partial<AppState>);
  } catch {
    return buildDefaultState();
  }
}

/** Persist AppState to localStorage safely. */
export function saveLocalState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota exceeded
  }
}
