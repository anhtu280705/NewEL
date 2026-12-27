import { AppState, FarmState, VocabWord } from '../types';
import { normalizeFarmState } from '../data/farmData';

export function hasMeaningfulProgress(state: AppState): boolean {
  const f = state.farm;
  const hasFarmProgress =
    Boolean(f) && (f.totalHarvested > 0 || f.gold !== 120 || (f.animals?.length ?? 0) > 1);
  return (
    Object.keys(state.vocabProgress).length > 0 ||
    state.customWords.length > 0 ||
    Object.keys(state.readingProgress ?? {}).length > 0 ||
    hasFarmProgress
  );
}

function mergeFarmStates(localRaw: FarmState | undefined, cloudRaw: FarmState | undefined): FarmState {
  const local = normalizeFarmState(localRaw);
  const cloud = normalizeFarmState(cloudRaw);

  const locTime = Date.parse(local.updatedAt || '');
  const clTime = Date.parse(cloud.updatedAt || '');
  const locScore = local.xp + local.totalHarvested * 50 + local.level * 100;
  const clScore = cloud.xp + cloud.totalHarvested * 50 + cloud.level * 100;

  let chosen: FarmState;
  if (!Number.isNaN(locTime) && !Number.isNaN(clTime) && locTime !== clTime) {
    chosen = locTime > clTime ? local : cloud;
  } else {
    chosen = locScore >= clScore ? local : cloud;
  }

  // Never lose unlocked plots when syncing between PC and phone
  const mergedPlots = chosen.plots.map((plot, idx) => ({
    ...plot,
    unlocked: Boolean(local.plots[idx]?.unlocked || cloud.plots[idx]?.unlocked),
  }));

  return {
    ...chosen,
    plots: mergedPlots,
    maxWater: Math.max(local.maxWater, cloud.maxWater),
    wateringCanTier: Math.max(local.wateringCanTier, cloud.wateringCanTier) as 1 | 2 | 3,
    sprinklerCount: Math.max(local.sprinklerCount, cloud.sprinklerCount),
    mineFloor: Math.max(local.mineFloor, cloud.mineFloor),
    donatedItems: Array.from(new Set([...(local.donatedItems ?? []), ...(cloud.donatedItems ?? [])])),
    claimedBundles: Array.from(
      new Set([...(local.claimedBundles ?? []), ...(cloud.claimedBundles ?? [])])
    ),
    greenhouseUnlocked: Boolean(local.greenhouseUnlocked || cloud.greenhouseUnlocked),
    fineRodUnlocked: Boolean(local.fineRodUnlocked || cloud.fineRodUnlocked),
  };
}

function pickNewerTimestamp(a?: string, b?: string): string | undefined {
  if (!a) return b;
  if (!b) return a;
  const timeA = Date.parse(a);
  const timeB = Date.parse(b);
  if (Number.isNaN(timeA)) return b;
  if (Number.isNaN(timeB)) return a;
  return timeA >= timeB ? a : b;
}

/**
 * Gộp thông minh tiến độ giữa máy cục bộ và dữ liệu đám mây
 * để khi đăng nhập trên thiết bị mới hoặc đồng bộ PC ↔ Điện thoại
 * không làm mất từ đã thuộc hay điểm bài đọc.
 */
export function mergeAppStates(local: AppState, cloud: AppState): AppState {
  const mergedVocab = { ...cloud.vocabProgress };
  for (const [wordId, locCard] of Object.entries(local.vocabProgress)) {
    const clCard = mergedVocab[wordId];
    if (!clCard) {
      mergedVocab[wordId] = locCard;
    } else {
      const locTime = locCard.lastReviewedAt ? Date.parse(locCard.lastReviewedAt) : 0;
      const clTime = clCard.lastReviewedAt ? Date.parse(clCard.lastReviewedAt) : 0;
      const chosen = locTime >= clTime ? locCard : clCard;
      mergedVocab[wordId] = {
        ...chosen,
        bookmarked: locCard.bookmarked || clCard.bookmarked,
      };
    }
  }

  const customMap = new Map<string, VocabWord>();
  for (const w of cloud.customWords ?? []) customMap.set(w.id, w);
  for (const w of local.customWords ?? []) customMap.set(w.id, w);

  const mergedReading = { ...(cloud.readingProgress ?? {}) };
  for (const [id, locR] of Object.entries(local.readingProgress ?? {})) {
    const clR = mergedReading[id];
    if (!clR) {
      mergedReading[id] = locR;
    } else {
      mergedReading[id] = {
        completed: locR.completed || clR.completed,
        bestScore: Math.max(locR.bestScore, clR.bestScore),
        lastScore: locR.lastScore ?? clR.lastScore,
        attempts: Math.max(locR.attempts, clR.attempts),
        lastReadAt: pickNewerTimestamp(locR.lastReadAt, clR.lastReadAt),
      };
    }
  }

  const mergedActivity = { ...cloud.activityLog };
  for (const [day, locLog] of Object.entries(local.activityLog)) {
    const clLog = mergedActivity[day];
    if (!clLog) {
      mergedActivity[day] = locLog;
    } else {
      mergedActivity[day] = {
        cardsReviewed: Math.max(locLog.cardsReviewed, clLog.cardsReviewed),
        quizzesCompleted: Math.max(locLog.quizzesCompleted, clLog.quizzesCompleted),
        tasksCompleted: Math.max(locLog.tasksCompleted, clLog.tasksCompleted),
      };
    }
  }

  const localHasData = hasMeaningfulProgress(local);
  const cloudHasData = hasMeaningfulProgress(cloud);
  const mergedSettings =
    !localHasData && cloudHasData
      ? { ...local.settings, ...cloud.settings }
      : { ...cloud.settings, ...local.settings };

  return {
    version: Math.max(local.version, cloud.version ?? 1),
    settings: mergedSettings,
    vocabProgress: mergedVocab,
    customWords: Array.from(customMap.values()),
    readingProgress: mergedReading,
    activityLog: mergedActivity,
    farm: mergeFarmStates(local.farm, cloud.farm),
  };
}
