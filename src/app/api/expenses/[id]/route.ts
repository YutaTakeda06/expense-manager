import { NextRequest } from 'next/server';
import { badRequest, messageResponse, notFound, withAuth } from '@/lib/server/apiResponse';
import { executeMutation } from '@/lib/server/db';
import { parseEntryInput } from '@/lib/server/entryRequest';
import { parseId } from '@/lib/server/routeParams';

const NOT_FOUND_MESSAGE = '支出が見つかりません。';

// 支出を更新
export function PUT(request: NextRequest, ctx: RouteContext<'/api/expenses/[id]'>) {
  return withAuth('支出更新エラー', async (user) => {
    const id = parseId((await ctx.params).id);
    if (id === null) return notFound(NOT_FOUND_MESSAGE);

    // 入力チェック
    const result = await parseEntryInput(await request.json(), user.userId);
    if (!result.ok) return badRequest(result.message);
    const { date, amount, categoryId, memo, budgetType } = result.input;

    // 自分の支出だけ更新できるよう user_id でも絞り込む
    const { affectedRows } = await executeMutation(
      'UPDATE expenses SET date = ?, amount = ?, category_id = ?, memo = ?, budget_type = ? WHERE id = ? AND user_id = ?;',
      [date, amount, categoryId, memo, budgetType, id, user.userId],
    );
    if (affectedRows === 0) return notFound(NOT_FOUND_MESSAGE);

    return messageResponse('支出を更新しました。');
  });
}

// 支出を削除
export function DELETE(_request: NextRequest, ctx: RouteContext<'/api/expenses/[id]'>) {
  return withAuth('支出削除エラー', async (user) => {
    const id = parseId((await ctx.params).id);
    if (id === null) return notFound(NOT_FOUND_MESSAGE);

    // 自分の支出だけ削除できるよう user_id でも絞り込む
    const { affectedRows } = await executeMutation(
      'DELETE FROM expenses WHERE id = ? AND user_id = ?;',
      [id, user.userId],
    );
    if (affectedRows === 0) return notFound(NOT_FOUND_MESSAGE);

    return messageResponse('支出を削除しました。');
  });
}
