import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeMutation } from '@/lib/db'; // DB共通モジュール
import { getAuthUser } from '@/lib/auth';
import { parseEntryInput } from '@/lib/entryRequest';

// ログイン中のユーザーの支出データを取得
export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    // DBから支出データを取得（user_id は返さない）
    const expenses = await executeQuery(
      'SELECT id, date, amount, category_id, memo, budget_type FROM expenses WHERE user_id = ? ORDER BY date, id;',
      [user.userId],
    );
    return NextResponse.json(expenses);
  } catch (err) {
    console.error('支出取得エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}

// 支出を追加
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    // 入力チェック
    const result = await parseEntryInput(await request.json(), user.userId);
    if (!result.ok) {
      return NextResponse.json({ message: result.message }, { status: 400 });
    }
    const { date, amount, categoryId, memo, budgetType } = result.input;

    // 支出を追加（user_id はログイン中のユーザー）
    const { insertId } = await executeMutation(
      'INSERT INTO expenses (user_id, date, amount, category_id, memo, budget_type) VALUES (?, ?, ?, ?, ?, ?);',
      [user.userId, date, amount, categoryId, memo, budgetType],
    );

    // 追加した支出のIDを返す
    return NextResponse.json({ id: insertId }, { status: 201 });
  } catch (err) {
    console.error('支出追加エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}
