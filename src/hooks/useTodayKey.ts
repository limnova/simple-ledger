import { useEffect, useState } from 'react';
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
 * 回到前台时同步本地日期。首页还需要在前台跨午夜时更新。
 */
export function useTodayKey({ refreshAtMidnight = false } = {}): TodaySnapshot {
  const [snapshot, setSnapshot] = useState<TodaySnapshot>(createSnapshot);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const refresh = () => {
      clearTimeout(timer);
      const now = dayjs();
      const next = createSnapshot(now);
      setSnapshot(prev => (prev.today === next.today ? prev : next));
      if (refreshAtMidnight) {
        const midnight = now.add(1, 'day').startOf('day');
        timer = setTimeout(refresh, midnight.diff(now));
      }
    };

    const handleStateChange = (nextState: AppStateStatus) => {
      if (nextState === 'active') refresh();
      else clearTimeout(timer);
    };

    if (refreshAtMidnight) refresh();
    const subscription = AppState.addEventListener('change', handleStateChange);
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [refreshAtMidnight]);

  return snapshot;
}
