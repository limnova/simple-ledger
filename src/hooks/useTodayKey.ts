import { useEffect, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { currentMonth, todayStr, type YearMonth } from '../utils/ledger';

export interface TodaySnapshot {
  today: string;
  currentMo: YearMonth;
}

function createSnapshot(): TodaySnapshot {
  return {
    today: todayStr(),
    currentMo: currentMonth(),
  };
}

/**
 * 监听 App 前台恢复事件，确保跨午夜后日期与当前月份自动刷新。
 */
export function useTodayKey(): TodaySnapshot {
  const [snapshot, setSnapshot] = useState<TodaySnapshot>(createSnapshot);

  useEffect(() => {
    const handleStateChange = (nextState: AppStateStatus) => {
      if (nextState !== 'active') {
        return;
      }
      const nextToday = todayStr();
      setSnapshot(prev => (prev.today === nextToday ? prev : createSnapshot()));
    };

    const subscription = AppState.addEventListener('change', handleStateChange);
    return () => {
      subscription.remove();
    };
  }, []);

  return snapshot;
}
