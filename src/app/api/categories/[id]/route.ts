import { NextRequest } from 'next/server';
import {
  badRequest,
  conflict,
  messageResponse,
  notFound,
  withAuth,
} from '@/lib/server/apiResponse';
import { parseCategoryName } from '@/lib/server/categoryRequest';
import {
  executeMutation,
  getMysqlErrno,
  MYSQL_ERROR_DUPLICATE_ENTRY,
  MYSQL_ERROR_ROW_IS_REFERENCED,
} from '@/lib/server/db';
import { parseId } from '@/lib/server/routeParams';

const NOT_FOUND_MESSAGE = 'カテゴリが見つかりません。';

// カテゴリ名を更新
export function PUT(request: NextRequest, ctx: RouteContext<'/api/categories/[id]'>) {
  return withAuth('カテゴリ更新エラー', async (user) => {
    const id = parseId((await ctx.params).id);
    if (id === null) return notFound(NOT_FOUND_MESSAGE);

    // 入力チェック
    const result = parseCategoryName(await request.json());
    if (!result.ok) return badRequest(result.message);

    try {
      // 自分のカテゴリだけ更新できるよう user_id でも絞り込む
      // ※名前が変わらない場合 affectedRows は 1（一致した行数）になる
      const { affectedRows } = await executeMutation(
        'UPDATE categories SET category_name = ? WHERE id = ? AND user_id = ?;',
        [result.name, id, user.userId],
      );
      if (affectedRows === 0) return notFound(NOT_FOUND_MESSAGE);

      return messageResponse('カテゴリを更新しました。');
    } catch (err) {
      // 同じ名前のカテゴリがすでにある（UNIQUE 制約違反）
      if (getMysqlErrno(err) === MYSQL_ERROR_DUPLICATE_ENTRY) {
        return conflict('同じ名前のカテゴリが既に存在します。');
      }
      throw err; // それ以外は withAuth で 500 にする
    }
  });
}

// カテゴリを削除
export function DELETE(_request: NextRequest, ctx: RouteContext<'/api/categories/[id]'>) {
  return withAuth('カテゴリ削除エラー', async (user) => {
    const id = parseId((await ctx.params).id);
    if (id === null) return notFound(NOT_FOUND_MESSAGE);

    try {
      // 自分のカテゴリだけ削除できるよう user_id でも絞り込む
      const { affectedRows } = await executeMutation(
        'DELETE FROM categories WHERE id = ? AND user_id = ?;',
        [id, user.userId],
      );
      if (affectedRows === 0) return notFound(NOT_FOUND_MESSAGE);

      return messageResponse('カテゴリを削除しました。');
    } catch (err) {
      // 予算・支出で使用中（外部キー ON DELETE RESTRICT による制約違反）
      if (getMysqlErrno(err) === MYSQL_ERROR_ROW_IS_REFERENCED) {
        return conflict('予算・支出で使用されているため削除できません。');
      }
      throw err; // それ以外は withAuth で 500 にする
    }
  });
}
