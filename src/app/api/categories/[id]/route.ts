import { NextRequest } from 'next/server';
import {
  badRequest,
  conflict,
  messageResponse,
  notFound,
  readJsonBody,
  withAuth,
} from '@/lib/server/apiResponse';
import { parseCategoryInput } from '@/lib/server/categoryRequest';
import {
  getMysqlErrno,
  MYSQL_ERROR_DUPLICATE_ENTRY,
  MYSQL_ERROR_ROW_IS_REFERENCED,
} from '@/lib/server/db';
import { deleteCategory, updateCategoryName } from '@/lib/server/repositories/categoryRepository';
import { parseId } from '@/lib/server/routeParams';

const NOT_FOUND_MESSAGE = 'カテゴリが見つかりません。';

// カテゴリ名を更新
export function PUT(request: NextRequest, ctx: RouteContext<'/api/categories/[id]'>) {
  return withAuth('カテゴリ更新エラー', async (user) => {
    const id = parseId((await ctx.params).id);
    if (id === null) return notFound(NOT_FOUND_MESSAGE);

    // 入力チェック
    const result = parseCategoryInput(await readJsonBody(request));
    if (!result.ok) return badRequest(result.message);

    try {
      // 自分のカテゴリだけ更新できる（リポジトリ側で user_id でも絞り込む）
      const updated = await updateCategoryName(id, user.userId, result.input.name);
      if (!updated) return notFound(NOT_FOUND_MESSAGE);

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
      // 自分のカテゴリだけ削除できる（リポジトリ側で user_id でも絞り込む）
      const deleted = await deleteCategory(id, user.userId);
      if (!deleted) return notFound(NOT_FOUND_MESSAGE);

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
