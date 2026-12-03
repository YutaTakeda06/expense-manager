import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeMutation } from '@/lib/db'; // DB共通モジュール
import { getAuthUser } from '@/lib/auth';
import {
  getMysqlErrno,
  MYSQL_ERROR_DUPLICATE_ENTRY,
  parseCategoryName,
} from '@/lib/categoryRequest';

// ログイン中のユーザーの予算カテゴリデータを取得
export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    // DBから予算カテゴリデータを取得（登録順。user_id は返さない）
    const categories = await executeQuery(
      'SELECT id, category_name FROM categories WHERE user_id = ? ORDER BY id;',
      [user.userId],
    );
    return NextResponse.json(categories);
  } catch (err) {
    console.error('予算カテゴリ取得エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}

// カテゴリを追加
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    // 入力チェック
    const result = parseCategoryName(await request.json());
    if (!result.ok) {
      return NextResponse.json({ message: result.message }, { status: 400 });
    }

    // カテゴリを追加（user_id はログイン中のユーザー）
    const { insertId } = await executeMutation(
      'INSERT INTO categories (user_id, category_name) VALUES (?, ?);',
      [user.userId, result.name],
    );

    // 追加したカテゴリのIDを返す
    return NextResponse.json({ id: insertId }, { status: 201 });
  } catch (err) {
    // 同じ名前のカテゴリがすでにある（UNIQUE 制約違反）
    if (getMysqlErrno(err) === MYSQL_ERROR_DUPLICATE_ENTRY) {
      return NextResponse.json(
        { message: '同じ名前のカテゴリが既に存在します。' },
        { status: 409 },
      );
    }
    console.error('カテゴリ追加エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}
