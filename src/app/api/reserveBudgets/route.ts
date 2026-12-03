import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeMutation } from '@/lib/db'; // DB共通モジュール
import { getAuthUser } from '@/lib/auth';

// ログイン中のユーザーの予備費データを取得
export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    // DBから予備費データを取得（user_id は返さない）
    const reserveBudgets = await executeQuery(
      'SELECT id, month, amount FROM reserve_budgets WHERE user_id = ? ORDER BY month;',
      [user.userId],
    );
    return NextResponse.json(reserveBudgets);
  } catch (err) {
    console.error('予備費取得エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}

// 予備費を登録・更新（その月のデータがなければ追加、あれば金額を更新）
export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    const { month, amount } = await request.json();

    // 月（YYYY-MM 形式）
    if (typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return NextResponse.json({ message: '月が正しくありません。' }, { status: 400 });
    }

    // 金額（0円以上の整数）
    if (typeof amount !== 'number' || !Number.isInteger(amount) || amount < 0) {
      return NextResponse.json(
        { message: '金額は0円以上の整数で入力してください。' },
        { status: 400 },
      );
    }

    // month は DATE 型なので、その月の1日として保存
    // UNIQUE (user_id, month) があるため、同じ月がすでにあれば金額だけ更新される
    await executeMutation(
      `INSERT INTO reserve_budgets (user_id, month, amount) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE amount = VALUES(amount);`,
      [user.userId, `${month}-01`, amount],
    );

    return NextResponse.json({ message: '予備費を保存しました。' });
  } catch (err) {
    console.error('予備費保存エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}
