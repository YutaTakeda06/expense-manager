import { NextRequest, NextResponse } from 'next/server';
import { badRequest, withAuth } from '@/lib/server/apiResponse';
import { executeMutation, executeQuery } from '@/lib/server/db';
import { parseEntryInput } from '@/lib/server/entryRequest';

// ログイン中のユーザーの予算データを取得
export function GET() {
  return withAuth('予算取得エラー', async (user) => {
    // DBから予算データを取得（user_id は返さない）
    const budgets = await executeQuery(
      'SELECT id, date, amount, category_id, memo FROM budgets WHERE user_id = ? ORDER BY date, id;',
      [user.userId],
    );
    return NextResponse.json(budgets);
  });
}

// 予算を追加
export function POST(request: NextRequest) {
  return withAuth('予算追加エラー', async (user) => {
    // 入力チェック
    const result = await parseEntryInput(await request.json(), user.userId);
    if (!result.ok) return badRequest(result.message);
    const { date, amount, categoryId, memo } = result.input;

    // 予算を追加（user_id はログイン中のユーザー）
    const { insertId } = await executeMutation(
      'INSERT INTO budgets (user_id, date, amount, category_id, memo) VALUES (?, ?, ?, ?, ?);',
      [user.userId, date, amount, categoryId, memo],
    );

    // 追加した予算のIDを返す
    return NextResponse.json({ id: insertId }, { status: 201 });
  });
}
