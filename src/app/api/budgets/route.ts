import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeMutation } from '@/lib/db'; // DB共通モジュール
import { getAuthUser } from '@/lib/auth';
import { parseEntryInput } from '@/lib/entryRequest';

// ログイン中のユーザーの予算データを取得
export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    // DBから予算データを取得（user_id は返さない）
    const budgets = await executeQuery(
      'SELECT id, date, amount, category_id, memo FROM budgets WHERE user_id = ? ORDER BY date, id;',
      [user.userId],
    );
    return NextResponse.json(budgets);
  } catch (err) {
    console.error('予算取得エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}

// 予算を追加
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
    const { date, amount, categoryId, memo } = result.input;

    // 予算を追加（user_id はログイン中のユーザー）
    const { insertId } = await executeMutation(
      'INSERT INTO budgets (user_id, date, amount, category_id, memo) VALUES (?, ?, ?, ?, ?);',
      [user.userId, date, amount, categoryId, memo],
    );

    // 追加した予算のIDを返す
    return NextResponse.json({ id: insertId }, { status: 201 });
  } catch (err) {
    console.error('予算追加エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}
