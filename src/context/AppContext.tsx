import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityDayLog,
  AppSettings,
  AppState,
  DeepLinkTarget,
  FarmState,
  TabId,
  VocabEase,
  VocabTopic,
  VocabWord,
} from '../types';
import { addFarmXp } from '../data/farmData';
import { DEFAULT_VOCAB_WORDS, VOCAB_TOPICS } from '../data/vocabData';
import { READING_PASSAGES } from '../data/readingData';
import { computeStreak, getDaysSinceStart, getTodayStr } from '../utils/date';
import { calculateNextReview, createInitialCardProgress, isWordDueToday } from '../utils/srs';
import { buildDefaultState, loadLocalState, normalizeAppState, saveLocalState } from '../utils/storage';

interface AppContextValue {
  state: AppState;
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  deepLink: DeepLinkTarget | null;
  clearDeepLink: () => void;
  navigateTo: (target: DeepLinkTarget) => void;

  // Derived data
  allWords: VocabWord[];
  allTopics: VocabTopic[];
  dueWordsToday: VocabWord[];
  bookmarkedWords: VocabWord[];
  masteredWordsCount: number;
  learningWordsCount: number;
  streak: number;
  daysSinceStart: number;
  todayCardsReviewed: number;
  readingCompletionPercent: number;
  readingCompletedCount: number;

  // Vocab actions
  rateVocabCard: (wordId: string, ease: VocabEase) => void;
  recordQuizResults: (results: { wordId: string; isCorrect: boolean }[]) => void;
  toggleBookmark: (wordId: string) => void;
  addCustomWord: (word: Omit<VocabWord, 'id' | 'isCustom'>) => void;
  addCustomWordsBulk: (words: Omit<VocabWord, 'id' | 'isCustom'>[]) => void;
  updateCustomWord: (word: VocabWord) => void;
  deleteCustomWord: (wordId: string) => void;

  // Reading actions
  saveReadingAttempt: (passageId: string, scorePercent: number) => void;

  // Farm actions
  updateFarm: (updater: (prev: FarmState) => FarmState) => void;

  // Settings & backup
  updateSettings: (partial: Partial<AppSettings>) => void;
  exportData: () => string;
  importData: (jsonText: string) => { ok: boolean; error?: string };
  resetData: () => void;
  replaceState: (next: AppState) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function bumpTodayActivity(
  prevLog: Record<string, ActivityDayLog>,
  delta: Partial<ActivityDayLog>
): Record<string, ActivityDayLog> {
  const today = getTodayStr();
  const cur = prevLog[today] ?? { cardsReviewed: 0, quizzesCompleted: 0, tasksCompleted: 0 };
  return {
    ...prevLog,
    [today]: {
      cardsReviewed: cur.cardsReviewed + (delta.cardsReviewed ?? 0),
      quizzesCompleted: cur.quizzesCompleted + (delta.quizzesCompleted ?? 0),
      tasksCompleted: cur.tasksCompleted + (delta.tasksCompleted ?? 0),
    },
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadLocalState);
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [deepLink, setDeepLink] = useState<DeepLinkTarget | null>(null);

  useEffect(() => {
    saveLocalState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [state.settings.theme]);

  const navigateTo = useCallback((target: DeepLinkTarget) => {
    setActiveTab(target.tab);
    setDeepLink(target);
  }, []);

  const clearDeepLink = useCallback(() => setDeepLink(null), []);

  const allWords = useMemo(
    () => [...DEFAULT_VOCAB_WORDS, ...state.customWords],
    [state.customWords]
  );

  const allTopics = useMemo<VocabTopic[]>(() => {
    if (state.customWords.length > 0) {
      return [
        ...VOCAB_TOPICS,
        {
          id: 'custom',
          title: 'Personal Vocabulary',
          titleVi: 'Từ vựng cá nhân của bạn',
          description: 'Các từ mới bạn tự thêm khi gặp trong lúc đọc.',
          iconName: 'Sparkles',
          color: 'indigo',
          group: 'custom',
          isCustom: true,
        },
      ];
    }
    return VOCAB_TOPICS;
  }, [state.customWords.length]);

  const dueWordsToday = useMemo(
    () => allWords.filter((w) => isWordDueToday(state.vocabProgress[w.id])),
    [allWords, state.vocabProgress]
  );

  const bookmarkedWords = useMemo(
    () => allWords.filter((w) => state.vocabProgress[w.id]?.bookmarked),
    [allWords, state.vocabProgress]
  );

  const masteredWordsCount = useMemo(
    () => allWords.filter((w) => state.vocabProgress[w.id]?.status === 'mastered').length,
    [allWords, state.vocabProgress]
  );

  const learningWordsCount = useMemo(
    () => allWords.filter((w) => state.vocabProgress[w.id]?.status === 'learning').length,
    [allWords, state.vocabProgress]
  );

  const streak = useMemo(() => computeStreak(state.activityLog), [state.activityLog]);

  const daysSinceStart = useMemo(
    () => getDaysSinceStart(state.settings.startDate),
    [state.settings.startDate]
  );

  const todayCardsReviewed = state.activityLog[getTodayStr()]?.cardsReviewed ?? 0;

  const readingCompletedCount = useMemo(
    () => READING_PASSAGES.filter((p) => state.readingProgress[p.id]?.completed).length,
    [state.readingProgress]
  );

  const readingCompletionPercent =
    READING_PASSAGES.length === 0
      ? 0
      : Math.round((readingCompletedCount / READING_PASSAGES.length) * 100);

  const rateVocabCard = useCallback((wordId: string, ease: VocabEase) => {
    setState((prev) => {
      const bonusWater = ease === 'again' ? 0 : 1;
      const bonusGold = ease === 'again' ? 2 : 4;
      const bonusXp = ease === 'again' ? 2 : 5;
      const nextLv = addFarmXp(prev.farm, bonusXp);
      return {
        ...prev,
        vocabProgress: {
          ...prev.vocabProgress,
          [wordId]: calculateNextReview(prev.vocabProgress[wordId], ease),
        },
        activityLog: bumpTodayActivity(prev.activityLog, { cardsReviewed: 1 }),
        farm: {
          ...prev.farm,
          gold: prev.farm.gold + bonusGold,
          water: Math.min(prev.farm.maxWater, prev.farm.water + bonusWater),
          level: nextLv.level,
          xp: nextLv.xp,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }, []);

  const recordQuizResults = useCallback((results: { wordId: string; isCorrect: boolean }[]) => {
    setState((prev) => {
      const nextVocab = { ...prev.vocabProgress };
      let correctCount = 0;
      for (const item of results) {
        const cur = nextVocab[item.wordId] ?? createInitialCardProgress();
        if (item.isCorrect) {
          correctCount += 1;
          nextVocab[item.wordId] = calculateNextReview(cur, 'good');
        } else {
          const updated = calculateNextReview(cur, 'again');
          nextVocab[item.wordId] = { ...updated, bookmarked: cur.bookmarked };
        }
      }
      const bonusWater = Math.floor(correctCount / 2);
      const bonusGold = correctCount * 6;
      const nextLv = addFarmXp(prev.farm, 10 + correctCount * 2);
      return {
        ...prev,
        vocabProgress: nextVocab,
        activityLog: bumpTodayActivity(prev.activityLog, {
          quizzesCompleted: 1,
          cardsReviewed: results.length,
        }),
        farm: {
          ...prev.farm,
          gold: prev.farm.gold + bonusGold,
          water: Math.min(prev.farm.maxWater, prev.farm.water + bonusWater),
          level: nextLv.level,
          xp: nextLv.xp,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }, []);

  const toggleBookmark = useCallback((wordId: string) => {
    setState((prev) => {
      const cur = prev.vocabProgress[wordId] ?? createInitialCardProgress();
      return {
        ...prev,
        vocabProgress: {
          ...prev.vocabProgress,
          [wordId]: { ...cur, bookmarked: !cur.bookmarked },
        },
      };
    });
  }, []);

  const addCustomWord = useCallback((wordInput: Omit<VocabWord, 'id' | 'isCustom'>) => {
    const newWord: VocabWord = {
      ...wordInput,
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      isCustom: true,
    };
    setState((prev) => ({ ...prev, customWords: [newWord, ...prev.customWords] }));
  }, []);

  const addCustomWordsBulk = useCallback((wordsInput: Omit<VocabWord, 'id' | 'isCustom'>[]) => {
    const now = Date.now();
    const created: VocabWord[] = wordsInput.map((wordInput, idx) => ({
      ...wordInput,
      id: `custom-${now}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      isCustom: true,
    }));
    setState((prev) => ({ ...prev, customWords: [...created, ...prev.customWords] }));
  }, []);

  const updateCustomWord = useCallback((updatedWord: VocabWord) => {
    setState((prev) => ({
      ...prev,
      customWords: prev.customWords.map((w) => (w.id === updatedWord.id ? updatedWord : w)),
    }));
  }, []);

  const deleteCustomWord = useCallback((wordId: string) => {
    setState((prev) => {
      const nextProgress = { ...prev.vocabProgress };
      delete nextProgress[wordId];
      return {
        ...prev,
        customWords: prev.customWords.filter((w) => w.id !== wordId),
        vocabProgress: nextProgress,
      };
    });
  }, []);

  const saveReadingAttempt = useCallback((passageId: string, scorePercent: number) => {
    setState((prev) => {
      const cur = prev.readingProgress[passageId] ?? { completed: false, bestScore: 0, attempts: 0 };
      const firstCompletion = !cur.completed && scorePercent >= 50;
      const passed = scorePercent >= 50;
      const nextLv = passed ? addFarmXp(prev.farm, 30) : { level: prev.farm.level, xp: prev.farm.xp };
      return {
        ...prev,
        readingProgress: {
          ...prev.readingProgress,
          [passageId]: {
            completed: cur.completed || passed,
            bestScore: Math.max(cur.bestScore, scorePercent),
            lastScore: scorePercent,
            attempts: cur.attempts + 1,
            lastReadAt: new Date().toISOString(),
          },
        },
        activityLog: bumpTodayActivity(prev.activityLog, {
          quizzesCompleted: 1,
          tasksCompleted: firstCompletion ? 1 : 0,
        }),
        farm: passed
          ? {
              ...prev.farm,
              gold: prev.farm.gold + 35,
              water: Math.min(prev.farm.maxWater, prev.farm.water + 5),
              fertilizer: prev.farm.fertilizer + 1,
              level: nextLv.level,
              xp: nextLv.xp,
              updatedAt: new Date().toISOString(),
            }
          : prev.farm,
      };
    });
  }, []);

  const updateFarm = useCallback((updater: (prev: FarmState) => FarmState) => {
    setState((prev) => {
      const next = updater(prev.farm);
      return {
        ...prev,
        farm: {
          ...next,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...partial } }));
  }, []);

  const exportData = useCallback((): string => JSON.stringify(state, null, 2), [state]);

  const importData = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<AppState>;
      if (typeof parsed !== 'object' || parsed === null || typeof parsed.settings !== 'object') {
        return { ok: false, error: 'Tệp JSON không đúng định dạng sao lưu của NewEL.' };
      }
      setState(normalizeAppState(parsed));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Không thể đọc tệp JSON. Vui lòng kiểm tra lại.' };
    }
  }, []);

  const resetData = useCallback(() => setState(buildDefaultState()), []);
  const replaceState = useCallback((next: AppState) => setState(next), []);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      activeTab,
      setActiveTab,
      deepLink,
      clearDeepLink,
      navigateTo,
      allWords,
      allTopics,
      dueWordsToday,
      bookmarkedWords,
      masteredWordsCount,
      learningWordsCount,
      streak,
      daysSinceStart,
      todayCardsReviewed,
      readingCompletionPercent,
      readingCompletedCount,
      rateVocabCard,
      recordQuizResults,
      toggleBookmark,
      addCustomWord,
      addCustomWordsBulk,
      updateCustomWord,
      deleteCustomWord,
      saveReadingAttempt,
      updateFarm,
      updateSettings,
      exportData,
      importData,
      resetData,
      replaceState,
    }),
    [
      state,
      activeTab,
      deepLink,
      clearDeepLink,
      navigateTo,
      allWords,
      allTopics,
      dueWordsToday,
      bookmarkedWords,
      masteredWordsCount,
      learningWordsCount,
      streak,
      daysSinceStart,
      todayCardsReviewed,
      readingCompletionPercent,
      readingCompletedCount,
      rateVocabCard,
      recordQuizResults,
      toggleBookmark,
      addCustomWord,
      addCustomWordsBulk,
      updateCustomWord,
      deleteCustomWord,
      saveReadingAttempt,
      updateFarm,
      updateSettings,
      exportData,
      importData,
      resetData,
      replaceState,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
