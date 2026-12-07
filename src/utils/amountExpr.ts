const MAX_INT_DIGITS = 7;
const MAX_CENTS = 999999999; // ¥9,999,999.99

export interface AmountExprResult {
  /** 合法时返回整数分；否则为 null */
  cents: number | null;
  /** 是否包含加减运算符 */
  hasOperator: boolean;
  /** 是否以运算符结尾（尚未输入右操作数） */
  endsWithOperator: boolean;
}

function parseTokenToCents(token: string): number {
  if (!token || token === '.') {
    return 0;
  }
  const [intPart = '0', decPart = ''] = token.split('.');
  const ints = parseInt(intPart || '0', 10) || 0;
  const paddedDec = (decPart + '00').slice(0, 2);
  const decs = parseInt(paddedDec, 10) || 0;
  return ints * 100 + decs;
}

/**
 * 将整数分格式化为不带多余尾零的金额输入字符串（例如 1850 -> "18.5", 1000 -> "10"）。
 */
export function centsToAmountStr(cents: number): string {
  if (!Number.isFinite(cents) || cents <= 0) {
    return '0';
  }
  const clamped = Math.min(Math.round(cents), MAX_CENTS);
  const yuan = Math.floor(clamped / 100);
  const fen = clamped % 100;
  if (fen === 0) {
    return String(yuan);
  }
  if (fen % 10 === 0) {
    return `${yuan}.${Math.floor(fen / 10)}`;
  }
  return `${yuan}.${String(fen).padStart(2, '0')}`;
}

/**
 * 使用整数分求值简易加减表达式，彻底避免浮点精度误差。
 */
export function evaluateAmountExpr(expr: string): AmountExprResult {
  const cleaned = expr.replace(/\s+/g, '');
  if (!cleaned) {
    return { cents: 0, hasOperator: false, endsWithOperator: false };
  }

  const hasOperator = /[+-]/.test(cleaned.slice(1));
  const endsWithOperator = /[+-]$/.test(cleaned);
  const target = endsWithOperator ? cleaned.slice(0, -1) : cleaned;

  if (!target) {
    return { cents: 0, hasOperator, endsWithOperator };
  }

  // 逐段解析 token 与运算符
  const tokens = target.split(/([+-])/);
  let acc = parseTokenToCents(tokens[0]);

  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i];
    const rhs = parseTokenToCents(tokens[i + 1] ?? '');
    if (op === '+') {
      acc += rhs;
    } else if (op === '-') {
      acc -= rhs;
    }
  }

  if (acc <= 0) {
    return { cents: 0, hasOperator, endsWithOperator };
  }

  return {
    cents: Math.min(acc, MAX_CENTS),
    hasOperator,
    endsWithOperator,
  };
}

function getLastSegment(expr: string): { prefix: string; segment: string } {
  const plusIdx = expr.lastIndexOf('+');
  const minusIdx = expr.lastIndexOf('-');
  const opIdx = Math.max(plusIdx, minusIdx);
  if (opIdx < 0) {
    return { prefix: '', segment: expr };
  }
  return {
    prefix: expr.slice(0, opIdx + 1),
    segment: expr.slice(opIdx + 1),
  };
}

/**
 * 处理记账键盘单次按键，支持数字、小数点、加减运算符、退格、清零与等号求值。
 */
export function applyAmountKey(prev: string, key: string): string {
  if (key === 'clear') {
    return '0';
  }

  if (key === '=') {
    const { cents } = evaluateAmountExpr(prev);
    return cents && cents > 0 ? centsToAmountStr(cents) : '0';
  }

  if (key === '+' || key === '-') {
    if (prev === '0') {
      return prev;
    }
    if (/[+-]$/.test(prev)) {
      return prev.slice(0, -1) + key;
    }
    const base = prev.endsWith('.') ? prev.slice(0, -1) : prev;
    // 若表达式已有运算符，先折叠求值再追加新运算符，保持表达式简洁可读
    if (/[+-]/.test(base.slice(1))) {
      const { cents } = evaluateAmountExpr(base);
      const folded = cents && cents > 0 ? centsToAmountStr(cents) : '0';
      return folded === '0' ? '0' : `${folded}${key}`;
    }
    return `${base}${key}`;
  }

  if (/^\d$/.test(key)) {
    const { prefix, segment } = getLastSegment(prev);
    if (!segment) {
      return `${prefix}${key}`;
    }
    const [intPart, decPart] = segment.split('.');
    if (decPart !== undefined) {
      return decPart.length < 2 ? `${prev}${key}` : prev;
    }
    if (intPart === '0') {
      return `${prefix}${key}`;
    }
    if (intPart.length < MAX_INT_DIGITS) {
      return `${prev}${key}`;
    }
    return prev;
  }

  if (key === '.') {
    const { prefix, segment } = getLastSegment(prev);
    if (!segment) {
      return `${prefix}0.`;
    }
    return segment.includes('.') ? prev : `${prev}.`;
  }

  if (key === 'del') {
    if (prev.length <= 1) {
      return '0';
    }
    let next = prev.slice(0, -1);
    if (next.endsWith('.')) {
      next = next.slice(0, -1) || '0';
    }
    return next || '0';
  }

  return prev;
}
