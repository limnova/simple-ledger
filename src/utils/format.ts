/**
 * 金额与日期格式化工具（所有金额单位统一为「分」整数，避免浮点误差）
 */

export function fmtMoney(cents: number): string {
  const abs = Math.abs(cents) / 100;
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return cents < 0 ? `-${formatted}` : formatted;
}

/**
 * 紧凑金额格式：满万缩写为 x.xx万（去多余尾零），万以下整数不带小数，有角分统一保留两位小数
 */
export function fmtShort(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const absYuan = Math.abs(cents) / 100;
  if (absYuan >= 10000) {
    const wan = (absYuan / 10000).toFixed(2).replace(/\.?0+$/, '');
    return `${sign}${wan}万`;
  }
  if (Math.abs(cents) % 100 === 0) {
    return `${sign}${Math.trunc(absYuan).toLocaleString('en-US')}`;
  }
  return `${sign}${absYuan.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDateYMD(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
