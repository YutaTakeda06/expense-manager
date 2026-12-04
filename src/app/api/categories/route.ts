import { NextRequest, NextResponse } from 'next/server';
import { badRequest, conflict, readJsonBody, withAuth } from '@/lib/server/apiResponse';
import { parseCategoryInput } from '@/lib/server/categoryRequest';
import { getMysqlErrno, MYSQL_ERROR_DUPLICATE_ENTRY } from '@/lib/server/db';
import { findCategories, insertCategory } from '@/lib/server/repositories/categoryRepository';

// ログイン中のユーザーのカテゴリ一覧を取得（登録順）
export function GET() {
  return withAuth('カテゴリ取得エラー', async (user) => {
    return NextResponse.json(await findCategories(user.userId));
  });
}

// カテゴリを追加
export function POST(request: NextRequest) {
  return withAuth('カテゴリ追加エラー', async (user) => {
    // 入力チェック
    const result = parseCategoryInput(await readJsonBody(request));
    if (!result.ok) return badRequest(result.message);

    try {
      // 追加したカテゴリのIDを返す
      const id = await insertCategory(user.userId, result.input.name);
      return NextResponse.json({ id }, { status: 201 });
    } catch (err) {
      // 同じ名前のカテゴリがすでにある（UNIQUE 制約違反）
      if (getMysqlErrno(err) === MYSQL_ERROR_DUPLICATE_ENTRY) {
        return conflict('同じ名前のカテゴリが既に存在します。');
      }
      throw err; // それ以外は withAuth で 500 にする
    }
  });
}
