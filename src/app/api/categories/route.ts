import { NextRequest, NextResponse } from 'next/server';
import { badRequest, conflict, withAuth } from '@/lib/server/apiResponse';
import { parseCategoryName } from '@/lib/server/categoryRequest';
import {
  executeMutation,
  executeQuery,
  getMysqlErrno,
  MYSQL_ERROR_DUPLICATE_ENTRY,
} from '@/lib/server/db';

// ログイン中のユーザーのカテゴリデータを取得
export function GET() {
  return withAuth('カテゴリ取得エラー', async (user) => {
    // DBからカテゴリデータを取得（登録順。user_id は返さない）
    const categories = await executeQuery(
      'SELECT id, category_name FROM categories WHERE user_id = ? ORDER BY id;',
      [user.userId],
    );
    return NextResponse.json(categories);
  });
}

// カテゴリを追加
export function POST(request: NextRequest) {
  return withAuth('カテゴリ追加エラー', async (user) => {
    // 入力チェック
    const result = parseCategoryName(await request.json());
    if (!result.ok) return badRequest(result.message);

    try {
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
        return conflict('同じ名前のカテゴリが既に存在します。');
      }
      throw err; // それ以外は withAuth で 500 にする
    }
  });
}
