import {
  applyAmountKey,
  centsToAmountStr,
  evaluateAmountExpr,
} from '../src/utils/amountExpr';

function typeKeys(keys: string[], initial = '0'): string {
  return keys.reduce((acc, k) => applyAmountKey(acc, k), initial);
}

describe('amountExpr', () => {
  test('handles basic numeric and decimal input with 2-decimal precision', () => {
    expect(typeKeys(['1', '8', '.', '5', '6', '9'])).toBe('18.56');
    expect(typeKeys(['.', '5'])).toBe('0.5');
    expect(typeKeys(['1', '2', 'del'])).toBe('1');
    expect(typeKeys(['1', '.', 'del'])).toBe('1');
    expect(typeKeys(['9', 'clear'])).toBe('0');
  });

  test('evaluates addition and subtraction in integer cents without float drift', () => {
    expect(evaluateAmountExpr('0.1+0.2')).toEqual({
      cents: 30,
      hasOperator: true,
      endsWithOperator: false,
    });
    expect(evaluateAmountExpr('18.5+6')).toEqual({
      cents: 2450,
      hasOperator: true,
      endsWithOperator: false,
    });
    expect(evaluateAmountExpr('100-23.45')).toEqual({
      cents: 7655,
      hasOperator: true,
      endsWithOperator: false,
    });
  });

  test('replaces trailing operator and folds chained expressions', () => {
    const replaced = typeKeys(['1', '2', '+', '-']);
    expect(replaced).toBe('12-');

    const chained = typeKeys(['1', '0', '+', '5', '+', '3', '=']);
    expect(chained).toBe('18');
  });

  test('clamps non-positive expression results to 0 on equals', () => {
    expect(applyAmountKey('10-25', '=')).toBe('0');
    expect(centsToAmountStr(1850)).toBe('18.5');
    expect(centsToAmountStr(1000)).toBe('10');
    expect(centsToAmountStr(1005)).toBe('10.05');
  });
});
