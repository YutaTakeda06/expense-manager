import { NextRequest, NextResponse } from 'next/server';
import { executeMutation } from '@/lib/db'; // DB共通モジュール
import { getAuthUser } from '@/lib/auth';
import { parseEntryInput, parseId } from '@/lib/entryRequest';

// 予算を更新
export async function PUT(request: NextRequest, ctx: RouteContext<'/api/budgets/[id]'>) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    const id = parseId((await ctx.params).id);
    if (id === null) {
      return NextResponse.json({ message: '予算が見つかりません。' }, { status: 404 });
    }

    // 入力チェック
    const result = await parseEntryInput(await request.json(), user.userId);
    if (!result.ok) {
      return NextResponse.json({ message: result.message }, { status: 400 });
    }
    const { date, amount, categoryId, memo } = result.input;

    // 自分の予算だけ更新できるよう user_id でも絞り込む
    const { affectedRows } = await executeMutation(
      'UPDATE budgets SET date = ?, amount = ?, category_id = ?, memo = ? WHERE id = ? AND user_id = ?;',
      [date, amount, categoryId, memo, id, user.userId],
    );
    if (affectedRows === 0) {
      return NextResponse.json({ message: '予算が見つかりません。' }, { status: 404 });
    }

    return NextResponse.json({ message: '予算を更新しました。' });
  } catch (err) {
    console.error('予算更新エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}

// 予算を削除
export async function DELETE(_request: NextRequest, ctx: RouteContext<'/api/budgets/[id]'>) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    const id = parseId((await ctx.params).id);
    if (id === null) {
      return NextResponse.json({ message: '予算が見つかりません。' }, { status: 404 });
    }

    // 自分の予算だけ削除できるよう user_id でも絞り込む
    const { affectedRows } = await executeMutation(
      'DELETE FROM budgets WHERE id = ? AND user_id = ?;',
      [id, user.userId],
    );
    if (affectedRows === 0) {
      return NextResponse.json({ message: '予算が見つかりません。' }, { status: 404 });
    }

    return NextResponse.json({ message: '予算を削除しました。' });
  } catch (err) {
    console.error('予算削除エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}
