import { useMemo } from 'react';
import type { LedgerRecord } from '../../types/ledger';
import { addDaysStr, mondayOfStr, sumByType } from '../../utils/ledger';

export interface HeatCellData {
  date: string;
  count: number;
  isFuture: boolean;
}

export interface MeStats {
  daysCount: number;
  monthsCount: number;
  totalOut: number;
  heatmapCols: HeatCellData[][];
}

export function computeMeStats(
  records: readonly LedgerRecord[],
  today: string,
): MeStats {
  const daySet = new Set<string>();
  const monthSet = new Set<string>();
  const counts = new Map<string, number>();

  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    daySet.add(r.date);
    monthSet.add(r.date.slice(0, 7));
    counts.set(r.date, (counts.get(r.date) ?? 0) + 1);
  }

  const mon = mondayOfStr(today);
  const start = addDaysStr(mon, -11 * 7);
  const heatmapCols: HeatCellData[][] = [];

  for (let w = 0; w < 12; w++) {
    const col: HeatCellData[] = [];
    for (let d = 0; d < 7; d++) {
      const ds = addDaysStr(start, w * 7 + d);
      col.push({
        date: ds,
        count: counts.get(ds) ?? 0,
        isFuture: ds > today,
      });
    }
    heatmapCols.push(col);
  }

  return {
    daysCount: daySet.size,
    monthsCount: monthSet.size,
    totalOut: sumByType(records, 'expense'),
    heatmapCols,
  };
}

export function useMeStats(
  records: readonly LedgerRecord[],
  today: string,
): MeStats {
  return useMemo(() => computeMeStats(records, today), [records, today]);
}
