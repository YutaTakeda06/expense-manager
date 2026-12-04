import 'server-only';
import { executeMutation, executeQuery } from '@/lib/server/db';
import type { CategoryWithUsage } from '@/types/category';

// categories テーブルの読み書き（SQL と DB の列名はこのファイルの中だけで扱う）

type CategoryRow = {
  id: number;
  category_name: string;
  usage_count: number | string; // COUNT の合計（ドライバーによって文字列になることがあるため）
};

const toCategory = (row: CategoryRow): CategoryWithUsage => ({
  id: row.id,
  categoryName: row.category_name,
  usageCount: Number(row.usage_count),
});

// ユーザーのカテゴリ一覧（登録順）。予算・支出で使われている件数も DB で数えて返す
// ※件数は budgets・expenses の category_id のインデックスで数える
export async function findCategories(userId: number): Promise<CategoryWithUsage[]> {
  const rows = await executeQuery<CategoryRow>(
    `SELECT c.id, c.category_name,
       (SELECT COUNT(*) FROM budgets b WHERE b.category_id = c.id)
       + (SELECT COUNT(*) FROM expenses e WHERE e.category_id = c.id) AS usage_count
     FROM categories c
     WHERE c.user_id = ?
     ORDER BY c.id;`,
    [userId],
  );
  return rows.map(toCategory);
}

// ユーザーのカテゴリが存在するか
export async function categoryExists(id: number, userId: number): Promise<boolean> {
  const rows = await executeQuery<{ id: number }>(
    'SELECT id FROM categories WHERE id = ? AND user_id = ?;',
    [id, userId],
  );
  return rows.length > 0;
}

// カテゴリを追加し、追加した ID を返す（同じ名前があれば UNIQUE 制約違反のエラーになる）
export async function insertCategory(userId: number, name: string): Promise<number> {
  const { insertId } = await executeMutation(
    'INSERT INTO categories (user_id, category_name) VALUES (?, ?);',
    [userId, name],
  );
  return insertId;
}

// カテゴリ名を更新する（対象が無ければ false）
// ※名前が変わらない場合も、一致した行があれば true
export async function updateCategoryName(
  id: number,
  userId: number,
  name: string,
): Promise<boolean> {
  const { affectedRows } = await executeMutation(
    'UPDATE categories SET category_name = ? WHERE id = ? AND user_id = ?;',
    [name, id, userId],
  );
  return affectedRows > 0;
}

// カテゴリを削除する（対象が無ければ false。使用中なら外部キー制約違反のエラーになる）
export async function deleteCategory(id: number, userId: number): Promise<boolean> {
  const { affectedRows } = await executeMutation(
    'DELETE FROM categories WHERE id = ? AND user_id = ?;',
    [id, userId],
  );
  return affectedRows > 0;
}
