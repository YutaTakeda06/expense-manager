import { NextRequest, NextResponse } from 'next/server';
import { badRequest, messageResponse, withAuth } from '@/lib/server/apiResponse';
import { executeMutation, executeQuery } from '@/lib/server/db';

// ログイン中のユーザーの予備費データを取得
export function GET() {
  return withAuth('予備費取得エラー', async (user) => {
    // DBから予備費データを取得（user_id は返さない）
    const reserveBudgets = await executeQuery(
      'SELECT id, month, amount FROM reserve_budgets WHERE user_id = ? ORDER BY month;',
      [user.userId],
    );
    return NextResponse.json(reserveBudgets);
  });
}

// 予備費を登録・更新（その月のデータがなければ追加、あれば金額を更新）
export function PUT(request: NextRequest) {
  return withAuth('予備費保存エラー', async (user) => {
    const { month, amount } = await request.json();

    // 月（YYYY-MM 形式）
    if (typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return badRequest('月が正しくありません。');
    }

    // 金額（0円以上の整数）
    if (typeof amount !== 'number' || !Number.isInteger(amount) || amount < 0) {
      return badRequest('金額は0円以上の整数で入力してください。');
    }

    // month は DATE 型なので、その月の1日として保存
    // UNIQUE (user_id, month) があるため、同じ月がすでにあれば金額だけ更新される
    await executeMutation(
      `INSERT INTO reserve_budgets (user_id, month, amount) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE amount = VALUES(amount);`,
      [user.userId, `${month}-01`, amount],
    );

    return messageResponse('予備費を保存しました。');
  });
}
