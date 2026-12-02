import { executeQuery } from '@/lib/db';
import type { BudgetType } from '@/types/entry';

// 予算・支出の追加・更新リクエストの値（チェック済み）
export type EntryInput = {
  date: string; // 'YYYY-MM-DD'
  amount: number;
  categoryId: number | null;
  memo: string | null;
  budgetType: BudgetType; // 支出のときだけ使う
};

// チェック結果（OK なら値、NG ならエラーメッセージ）
type ParseResult =
  | { ok: true; input: EntryInput }
  | { ok: false; message: string };

// 予算・支出の追加・更新リクエストの中身をチェックする
// ※カテゴリは「ログイン中のユーザーのカテゴリか」まで DB で確認する
export async function parseEntryInput(body: unknown, userId: number): Promise<ParseResult> {
  const { date, amount, categoryId, memo, budgetType } = (body ?? {}) as Record<string, unknown>;

  // 日付（YYYY-MM-DD 形式）
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { ok: false, message: '日付が正しくありません。' };
  }

  // 金額（1円以上の整数）
  if (typeof amount !== 'number' || !Number.isInteger(amount) || amount <= 0) {
    return { ok: false, message: '金額は1円以上の整数で入力してください。' };
  }

  // メモ（任意。255文字まで）
  if (memo != null && (typeof memo !== 'string' || memo.length > 255)) {
    return { ok: false, message: 'メモは255文字以内で入力してください。' };
  }

  // 支出元（支出のみ使用。未指定なら通常予算）
  if (budgetType != null && budgetType !== 'normal' && budgetType !== 'reserve') {
    return { ok: false, message: '支出元が正しくありません。' };
  }

  // カテゴリ（任意。指定された場合は自分のカテゴリかどうかを確認）
  if (categoryId != null) {
    if (typeof categoryId !== 'number' || !Number.isInteger(categoryId)) {
      return { ok: false, message: 'カテゴリが正しくありません。' };
    }

    const categories = await executeQuery<{ id: number }>(
      'SELECT id FROM categories WHERE id = ? AND user_id = ?',
      [categoryId, userId]
    );
    if (categories.length === 0) {
      return { ok: false, message: 'カテゴリが見つかりません。' };
    }
  }

  return {
    ok: true,
    input: {
      date,
      amount,
      // ※ここまでのチェックで型が確定しているため as で指定
      categoryId: (categoryId as number | null | undefined) ?? null,
      memo: typeof memo === 'string' && memo.trim() !== '' ? memo.trim() : null,
      budgetType: (budgetType as BudgetType | null | undefined) ?? 'normal',
    },
  };
}

// URL の [id] を数値に変換する（不正な値なら null）
export function parseId(id: string): number | null {
  const value = Number(id);
  return Number.isInteger(value) && value > 0 ? value : null;
}
