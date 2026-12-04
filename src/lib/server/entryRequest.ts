import 'server-only';
import { categoryExists } from '@/lib/server/repositories/categoryRepository';
import {
  invalid,
  isDateString,
  isInteger,
  toRecord,
  valid,
  type ParseResult,
} from '@/lib/server/validators';
import {
  ENTRY_AMOUNT_MIN,
  getAmountErrorMessage,
  isValidAmount,
  MEMO_MAX_LENGTH,
} from '@/lib/shared/validationRules';
import { DEFAULT_BUDGET_TYPE, isBudgetType, type BudgetType } from '@/lib/shared/budgetTypes';

// 予算・支出の追加・更新リクエストの値（チェック済み）
export type EntryInput = {
  date: string; // 'YYYY-MM-DD'
  amount: number;
  categoryId: number | null;
  memo: string | null;
  budgetType: BudgetType; // 支出のときだけ使う
};

// 予算・支出の追加・更新リクエストの中身をチェックする
// ※カテゴリは「ログイン中のユーザーのカテゴリか」まで DB で確認する
export async function parseEntryInput(
  body: unknown,
  userId: number,
): Promise<ParseResult<EntryInput>> {
  const { date, amount, categoryId, memo, budgetType } = toRecord(body);

  // 日付（YYYY-MM-DD 形式）
  if (!isDateString(date)) {
    return invalid('日付が正しくありません。');
  }

  // 金額（1円以上の整数）
  if (!isValidAmount(amount, ENTRY_AMOUNT_MIN)) {
    return invalid(getAmountErrorMessage(ENTRY_AMOUNT_MIN));
  }

  // メモ（任意。MEMO_MAX_LENGTH 文字まで）
  if (memo != null && (typeof memo !== 'string' || memo.length > MEMO_MAX_LENGTH)) {
    return invalid(`メモは${MEMO_MAX_LENGTH}文字以内で入力してください。`);
  }

  // 支出元（支出のみ使用。未指定なら DEFAULT_BUDGET_TYPE）
  if (budgetType != null && !isBudgetType(budgetType)) {
    return invalid('支出元が正しくありません。');
  }

  // カテゴリ（任意。指定された場合は自分のカテゴリかどうかを確認）
  if (categoryId != null) {
    if (!isInteger(categoryId)) {
      return invalid('カテゴリが正しくありません。');
    }

    if (!(await categoryExists(categoryId, userId))) {
      return invalid('カテゴリが見つかりません。');
    }
  }

  return valid({
    date,
    amount,
    // ※ここまでのチェックで型が確定しているため as で指定
    categoryId: (categoryId as number | null | undefined) ?? null,
    memo: typeof memo === 'string' && memo.trim() !== '' ? memo.trim() : null,
    budgetType: (budgetType as BudgetType | null | undefined) ?? DEFAULT_BUDGET_TYPE,
  });
}
