import 'server-only';
import { invalid, isMonthString, toRecord, valid, type ParseResult } from '@/lib/server/validators';
import {
  getAmountErrorMessage,
  isValidAmount,
  RESERVE_AMOUNT_MIN,
} from '@/lib/shared/validationRules';

// 予備費の登録・更新リクエスト（月・金額）をチェックする
export function parseReserveBudgetInput(
  body: unknown,
): ParseResult<{ month: string; amount: number }> {
  const { month, amount } = toRecord(body);

  // 月（YYYY-MM 形式）
  if (!isMonthString(month)) {
    return invalid('月が正しくありません。');
  }

  // 金額（0円以上の整数）
  if (!isValidAmount(amount, RESERVE_AMOUNT_MIN)) {
    return invalid(getAmountErrorMessage(RESERVE_AMOUNT_MIN));
  }

  return valid({ month, amount });
}
