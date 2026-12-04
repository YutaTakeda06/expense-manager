import { NextRequest, NextResponse } from 'next/server';
import { badRequest, messageResponse, readJsonBody, withAuth } from '@/lib/server/apiResponse';
import { parseReserveBudgetInput } from '@/lib/server/reserveBudgetRequest';
import {
  findReserveBudgets,
  saveReserveBudget,
} from '@/lib/server/repositories/reserveBudgetRepository';

// ログイン中のユーザーの予備費の一覧を取得（月は 'YYYY-MM'）
export function GET() {
  return withAuth('予備費取得エラー', async (user) => {
    return NextResponse.json(await findReserveBudgets(user.userId));
  });
}

// 予備費を登録・更新（その月のデータがなければ追加、あれば金額を更新）
export function PUT(request: NextRequest) {
  return withAuth('予備費保存エラー', async (user) => {
    // 入力チェック
    const result = parseReserveBudgetInput(await readJsonBody(request));
    if (!result.ok) return badRequest(result.message);

    await saveReserveBudget(user.userId, result.input);
    return messageResponse('予備費を保存しました。');
  });
}
