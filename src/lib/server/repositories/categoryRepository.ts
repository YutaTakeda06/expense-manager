import 'server-only';
import { executeMutation, executeQuery } from '@/lib/server/db';
import type { Category } from '@/types/category';

// categories テーブルの読み書き（SQL と DB の列名はこのファイルの中だけで扱う）

type CategoryRow = {
  id: number;
  category_name: string;
};

const toCategory = (row: CategoryRow): Category => ({
  id: row.id,
  categoryName: row.category_name,
});

// ユーザーのカテゴリ一覧（登録順）
export async function findCategories(userId: number): Promise<Category[]> {
  const rows = await executeQuery<CategoryRow>(
    'SELECT id, category_name FROM categories WHERE user_id = ? ORDER BY id;',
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
