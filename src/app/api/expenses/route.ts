import { NextRequest, NextResponse } from 'next/server';
import { badRequest, withAuth } from '@/lib/server/apiResponse';
import { executeMutation, executeQuery } from '@/lib/server/db';
import { parseEntryInput } from '@/lib/server/entryRequest';

// ログイン中のユーザーの支出データを取得
export function GET() {
  return withAuth('支出取得エラー', async (user) => {
    // DBから支出データを取得（user_id は返さない）
    const expenses = await executeQuery(
      'SELECT id, date, amount, category_id, memo, budget_type FROM expenses WHERE user_id = ? ORDER BY date, id;',
      [user.userId],
    );
    return NextResponse.json(expenses);
  });
}

// 支出を追加
export function POST(request: NextRequest) {
  return withAuth('支出追加エラー', async (user) => {
    // 入力チェック
    const result = await parseEntryInput(await request.json(), user.userId);
    if (!result.ok) return badRequest(result.message);
    const { date, amount, categoryId, memo, budgetType } = result.input;

    // 支出を追加（user_id はログイン中のユーザー）
    const { insertId } = await executeMutation(
      'INSERT INTO expenses (user_id, date, amount, category_id, memo, budget_type) VALUES (?, ?, ?, ?, ?, ?);',
      [user.userId, date, amount, categoryId, memo, budgetType],
    );

    // 追加した支出のIDを返す
    return NextResponse.json({ id: insertId }, { status: 201 });
  });
}
