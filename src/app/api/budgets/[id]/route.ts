import { NextRequest } from 'next/server';
import { badRequest, messageResponse, notFound, withAuth } from '@/lib/server/apiResponse';
import { executeMutation } from '@/lib/server/db';
import { parseEntryInput } from '@/lib/server/entryRequest';
import { parseId } from '@/lib/server/routeParams';

const NOT_FOUND_MESSAGE = '予算が見つかりません。';

// 予算を更新
export function PUT(request: NextRequest, ctx: RouteContext<'/api/budgets/[id]'>) {
  return withAuth('予算更新エラー', async (user) => {
    const id = parseId((await ctx.params).id);
    if (id === null) return notFound(NOT_FOUND_MESSAGE);

    // 入力チェック
    const result = await parseEntryInput(await request.json(), user.userId);
    if (!result.ok) return badRequest(result.message);
    const { date, amount, categoryId, memo } = result.input;

    // 自分の予算だけ更新できるよう user_id でも絞り込む
    const { affectedRows } = await executeMutation(
      'UPDATE budgets SET date = ?, amount = ?, category_id = ?, memo = ? WHERE id = ? AND user_id = ?;',
      [date, amount, categoryId, memo, id, user.userId],
    );
    if (affectedRows === 0) return notFound(NOT_FOUND_MESSAGE);

    return messageResponse('予算を更新しました。');
  });
}

// 予算を削除
export function DELETE(_request: NextRequest, ctx: RouteContext<'/api/budgets/[id]'>) {
  return withAuth('予算削除エラー', async (user) => {
    const id = parseId((await ctx.params).id);
    if (id === null) return notFound(NOT_FOUND_MESSAGE);

    // 自分の予算だけ削除できるよう user_id でも絞り込む
    const { affectedRows } = await executeMutation(
      'DELETE FROM budgets WHERE id = ? AND user_id = ?;',
      [id, user.userId],
    );
    if (affectedRows === 0) return notFound(NOT_FOUND_MESSAGE);

    return messageResponse('予算を削除しました。');
  });
}
