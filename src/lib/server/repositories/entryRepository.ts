import 'server-only';
import { executeMutation, executeQuery } from '@/lib/server/db';
import { getMonthRange } from '@/lib/shared/format';
import type { EntryInput } from '@/lib/server/entryRequest';
import type { Budget } from '@/types/budget';
import type { BudgetType, EntryType } from '@/types/entry';
import type { Expense } from '@/types/expense';

// budgets・expenses テーブルの読み書き（SQL と DB の列名はこのファイルの中だけで扱う）

// 明細の種類ごとのテーブル（支出のテーブルだけ budget_type 列がある）
// ※テーブル名は SQL に直接埋め込むため、ここで決めた値だけを使う
const ENTRY_TABLES: Record<EntryType, { table: string; hasBudgetType: boolean }> = {
  budget: { table: 'budgets', hasBudgetType: false },
  expense: { table: 'expenses', hasBudgetType: true },
};

// 予算・支出（支出のときだけ budgetType がある）
export type Entry = Budget | Expense;

type EntryRow = {
  id: number;
  date: string; // 'YYYY-MM-DD'
  amount: number;
  category_id: number | null;
  memo: string | null;
  budget_type?: BudgetType;
};

// 共通の列（この順で SELECT・INSERT・UPDATE する）
const COMMON_COLUMNS = ['date', 'amount', 'category_id', 'memo'];

// 種類ごとの列名
function getColumns(type: EntryType) {
  return ENTRY_TABLES[type].hasBudgetType ? [...COMMON_COLUMNS, 'budget_type'] : COMMON_COLUMNS;
}

// 列の順に並べた値
function getValues(type: EntryType, input: EntryInput) {
  const values = [input.date, input.amount, input.categoryId, input.memo];
  return ENTRY_TABLES[type].hasBudgetType ? [...values, input.budgetType] : values;
}

const toEntry = (row: EntryRow): Entry => ({
  id: row.id,
  date: row.date.slice(0, 10),
  amount: row.amount,
  categoryId: row.category_id,
  memo: row.memo ?? undefined,
  ...(row.budget_type !== undefined && { budgetType: row.budget_type }),
});

// ユーザーの予算・支出の一覧（日付順）
// month（'YYYY-MM'）を渡すとその月の分だけ取得する（(user_id, date) のインデックスで絞り込む）
export async function findEntries(
  type: EntryType,
  userId: number,
  month?: string,
): Promise<Entry[]> {
  const { table } = ENTRY_TABLES[type];
  const select = `SELECT id, ${getColumns(type).join(', ')} FROM ${table}`;

  if (month === undefined) {
    const rows = await executeQuery<EntryRow>(`${select} WHERE user_id = ? ORDER BY date, id;`, [
      userId,
    ]);
    return rows.map(toEntry);
  }

  const { start, end } = getMonthRange(month);
  const rows = await executeQuery<EntryRow>(
    `${select} WHERE user_id = ? AND date >= ? AND date < ? ORDER BY date, id;`,
    [userId, start, end],
  );
  return rows.map(toEntry);
}

// 予算・支出を追加し、追加した ID を返す
export async function insertEntry(
  type: EntryType,
  userId: number,
  input: EntryInput,
): Promise<number> {
  const { table } = ENTRY_TABLES[type];
  const columns = ['user_id', ...getColumns(type)];
  const { insertId } = await executeMutation(
    `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')});`,
    [userId, ...getValues(type, input)],
  );
  return insertId;
}

// 予算・支出を更新する（自分のデータが無ければ false）
export async function updateEntry(
  type: EntryType,
  id: number,
  userId: number,
  input: EntryInput,
): Promise<boolean> {
  const { table } = ENTRY_TABLES[type];
  const assignments = getColumns(type).map((column) => `${column} = ?`);
  const { affectedRows } = await executeMutation(
    `UPDATE ${table} SET ${assignments.join(', ')} WHERE id = ? AND user_id = ?;`,
    [...getValues(type, input), id, userId],
  );
  return affectedRows > 0;
}

// 予算・支出を削除する（自分のデータが無ければ false）
export async function deleteEntry(type: EntryType, id: number, userId: number): Promise<boolean> {
  const { table } = ENTRY_TABLES[type];
  const { affectedRows } = await executeMutation(
    `DELETE FROM ${table} WHERE id = ? AND user_id = ?;`,
    [id, userId],
  );
  return affectedRows > 0;
}
