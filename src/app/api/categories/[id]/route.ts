import { NextRequest, NextResponse } from 'next/server';
import { executeMutation } from '@/lib/db'; // DB共通モジュール
import { getAuthUser } from '@/lib/auth';
import { parseId } from '@/lib/entryRequest';
import {
  getMysqlErrno,
  MYSQL_ERROR_DUPLICATE_ENTRY,
  MYSQL_ERROR_ROW_IS_REFERENCED,
  parseCategoryName,
} from '@/lib/categoryRequest';

// カテゴリ名を更新
export async function PUT(request: NextRequest, ctx: RouteContext<'/api/categories/[id]'>) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    const id = parseId((await ctx.params).id);
    if (id === null) {
      return NextResponse.json({ message: 'カテゴリが見つかりません。' }, { status: 404 });
    }

    // 入力チェック
    const result = parseCategoryName(await request.json());
    if (!result.ok) {
      return NextResponse.json({ message: result.message }, { status: 400 });
    }

    // 自分のカテゴリだけ更新できるよう user_id でも絞り込む
    // ※名前が変わらない場合 affectedRows は 1（一致した行数）になる
    const { affectedRows } = await executeMutation(
      'UPDATE categories SET category_name = ? WHERE id = ? AND user_id = ?;',
      [result.name, id, user.userId],
    );
    if (affectedRows === 0) {
      return NextResponse.json({ message: 'カテゴリが見つかりません。' }, { status: 404 });
    }

    return NextResponse.json({ message: 'カテゴリを更新しました。' });
  } catch (err) {
    // 同じ名前のカテゴリがすでにある（UNIQUE 制約違反）
    if (getMysqlErrno(err) === MYSQL_ERROR_DUPLICATE_ENTRY) {
      return NextResponse.json(
        { message: '同じ名前のカテゴリが既に存在します。' },
        { status: 409 },
      );
    }
    console.error('カテゴリ更新エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}

// カテゴリを削除
export async function DELETE(_request: NextRequest, ctx: RouteContext<'/api/categories/[id]'>) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    const id = parseId((await ctx.params).id);
    if (id === null) {
      return NextResponse.json({ message: 'カテゴリが見つかりません。' }, { status: 404 });
    }

    // 自分のカテゴリだけ削除できるよう user_id でも絞り込む
    const { affectedRows } = await executeMutation(
      'DELETE FROM categories WHERE id = ? AND user_id = ?;',
      [id, user.userId],
    );
    if (affectedRows === 0) {
      return NextResponse.json({ message: 'カテゴリが見つかりません。' }, { status: 404 });
    }

    return NextResponse.json({ message: 'カテゴリを削除しました。' });
  } catch (err) {
    // 予算・支出で使用中（外部キー ON DELETE RESTRICT による制約違反）
    if (getMysqlErrno(err) === MYSQL_ERROR_ROW_IS_REFERENCED) {
      return NextResponse.json(
        { message: '予算・支出で使用されているため削除できません。' },
        { status: 409 },
      );
    }
    console.error('カテゴリ削除エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}
