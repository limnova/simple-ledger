import { useSyncExternalStore } from 'react';
import dayjs from 'dayjs';
import { AppState, type AppStateStatus } from 'react-native';
import type { YearMonth } from '../utils/ledger';

export interface TodaySnapshot {
  today: string;
  currentMo: YearMonth;
}

function createSnapshot(now = dayjs()): TodaySnapshot {
  return {
    today: now.format('YYYY-MM-DD'),
    currentMo: { y: now.year(), m: now.month() + 1 },
  };
}

/**
 * 模块级单例日期订阅源：避免 5 个页面各自注册重复的 AppState 监听（client-event-listeners）。
 */
const listeners = new Set<() => void>();
let currentSnapshot: TodaySnapshot | null = null;
let midnightWatchers = 0;
let midnightTimer: ReturnType<typeof setTimeout> | undefined;
let appStateSub: { remove: () => void } | null = null;

function notifyIfChanged(now = dayjs()): void {
  const next = createSnapshot(now);
  if (!currentSnapshot || currentSnapshot.today !== next.today) {
    currentSnapshot = next;
    listeners.forEach(listener => listener());
  }
}

function scheduleMidnightTimer(now = dayjs()): void {
  clearTimeout(midnightTimer);
  midnightTimer = undefined;
  if (midnightWatchers <= 0) {
    return;
  }
  const midnight = now.add(1, 'day').startOf('day');
  midnightTimer = setTimeout(() => {
    const tickNow = dayjs();
    notifyIfChanged(tickNow);
    scheduleMidnightTimer(tickNow);
  }, Math.max(midnight.diff(now), 1));
}

function handleAppStateChange(nextState: AppStateStatus): void {
  if (nextState === 'active') {
    const now = dayjs();
    notifyIfChanged(now);
    scheduleMidnightTimer(now);
  } else {
    clearTimeout(midnightTimer);
    midnightTimer = undefined;
  }
}

function getSnapshot(): TodaySnapshot {
  const now = dayjs();
  const todayKey = now.format('YYYY-MM-DD');
  if (!currentSnapshot || currentSnapshot.today !== todayKey) {
    currentSnapshot = createSnapshot(now);
  }
  return currentSnapshot;
}

function subscribeToday(
  listener: () => void,
  refreshAtMidnight: boolean,
): () => void {
  const wasEmpty = listeners.size === 0;
  listeners.add(listener);

  if (wasEmpty) {
    getSnapshot();
    appStateSub = AppState.addEventListener('change', handleAppStateChange);
  }

  if (refreshAtMidnight) {
    midnightWatchers += 1;
    const now = dayjs();
    notifyIfChanged(now);
    scheduleMidnightTimer(now);
  }

  return () => {
    listeners.delete(listener);
    if (refreshAtMidnight) {
      midnightWatchers = Math.max(0, midnightWatchers - 1);
      if (midnightWatchers === 0) {
        clearTimeout(midnightTimer);
        midnightTimer = undefined;
      }
    }
    if (listeners.size === 0) {
      clearTimeout(midnightTimer);
      midnightTimer = undefined;
      appStateSub?.remove();
      appStateSub = null;
      currentSnapshot = null;
    }
  };
}

function subscribePassive(onStoreChange: () => void): () => void {
  return subscribeToday(onStoreChange, false);
}

function subscribeMidnight(onStoreChange: () => void): () => void {
  return subscribeToday(onStoreChange, true);
}

/**
 * 回到前台时同步本地日期。首页还需要在前台跨午夜时更新。
 */
export function useTodayKey({ refreshAtMidnight = false } = {}): TodaySnapshot {
  return useSyncExternalStore(
    refreshAtMidnight ? subscribeMidnight : subscribePassive,
    getSnapshot,
    getSnapshot,
  );
}
