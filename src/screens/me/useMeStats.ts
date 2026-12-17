import { useMemo } from 'react';
import dayjs from 'dayjs';
import type { LedgerRecord } from '../../types/ledger';
import { addDaysStr, mondayOfStr } from '../../utils/ledger';

export interface HeatCellData {
  date: string;
  count: number;
  isFuture: boolean;
}

export interface MeStats {
  daysCount: number;
  monthsCount: number;
  totalOut: number;
  hasHeatmapActivity: boolean;
  heatmapCols: HeatCellData[][];
}

export function computeMeStats(
  records: readonly LedgerRecord[],
  today: string,
): MeStats {
  const daySet = new Set<string>();
  const monthSet = new Set<string>();
  const counts = new Map<string, number>();
  let totalOut = 0;

  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    daySet.add(r.date);
    monthSet.add(r.date.slice(0, 7));
    counts.set(r.date, (counts.get(r.date) ?? 0) + 1);
    if (r.type === 'expense') {
      totalOut += r.amount;
    }
  }

  const mon = mondayOfStr(today);
  const startD = dayjs(addDaysStr(mon, -11 * 7));
  const heatmapCols: HeatCellData[][] = [];
  let hasHeatmapActivity = false;

  for (let w = 0; w < 12; w++) {
    const col: HeatCellData[] = [];
    for (let d = 0; d < 7; d++) {
      const ds = startD.add(w * 7 + d, 'day').format('YYYY-MM-DD');
      const count = counts.get(ds) ?? 0;
      if (count > 0) {
        hasHeatmapActivity = true;
      }
      col.push({
        date: ds,
        count,
        isFuture: ds > today,
      });
    }
    heatmapCols.push(col);
  }

  return {
    daysCount: daySet.size,
    monthsCount: monthSet.size,
    totalOut,
    hasHeatmapActivity,
    heatmapCols,
  };
}

export function useMeStats(
  records: readonly LedgerRecord[],
  today: string,
): MeStats {
  return useMemo(() => computeMeStats(records, today), [records, today]);
}
