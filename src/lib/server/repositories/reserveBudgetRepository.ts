import 'server-only';
import { executeMutation, executeQuery } from '@/lib/server/db';
import type { ReserveBudget } from '@/types/reserveBudget';

// reserve_budgets テーブルの読み書き（SQL と DB の列名はこのファイルの中だけで扱う）
// ※month 列は DATE 型で、その月の1日として保存している

// ユーザーの予備費の一覧（月の順。月は 'YYYY-MM' にして返す）
export async function findReserveBudgets(userId: number): Promise<ReserveBudget[]> {
  const rows = await executeQuery<{ month: string; amount: number }>(
    'SELECT month, amount FROM reserve_budgets WHERE user_id = ? ORDER BY month;',
    [userId],
  );
  return rows.map((row) => ({ month: row.month.slice(0, 7), amount: row.amount }));
}

// 予備費を登録・更新する（month は 'YYYY-MM'）
// UNIQUE (user_id, month) があるため、同じ月がすでにあれば金額だけ更新される
export async function saveReserveBudget(
  userId: number,
  { month, amount }: ReserveBudget,
): Promise<void> {
  await executeMutation(
    `INSERT INTO reserve_budgets (user_id, month, amount) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE amount = VALUES(amount);`,
    [userId, `${month}-01`, amount],
  );
}
