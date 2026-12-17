/**
 * 金额格式化工具（所有金额单位统一为「分」整数，避免浮点误差）
 */

export const SHORT_THRESHOLD_CENTS = 1_000_000; // ¥10,000

const MONEY_FORMATTER = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const INT_FORMATTER = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

const TRAILING_ZERO_RE = /\.?0+$/;

export function fmtMoney(cents: number): string {
  const formatted = MONEY_FORMATTER.format(Math.abs(cents) / 100);
  return cents < 0 ? `-${formatted}` : formatted;
}

/**
 * 紧凑金额格式：满万缩写为 x.xx万（去多余尾零），万以下整数不带小数，有角分统一保留两位小数
 */
export function fmtShort(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const absCents = Math.abs(cents);
  if (absCents >= SHORT_THRESHOLD_CENTS) {
    const wan = (absCents / SHORT_THRESHOLD_CENTS)
      .toFixed(2)
      .replace(TRAILING_ZERO_RE, '');
    return `${sign}${wan}万`;
  }
  const absYuan = absCents / 100;
  if (absCents % 100 === 0) {
    return `${sign}${INT_FORMATTER.format(Math.trunc(absYuan))}`;
  }
  return `${sign}${MONEY_FORMATTER.format(absYuan)}`;
}
