import { NextResponse, type NextRequest } from 'next/server';
import { withErrorHandling } from '@/lib/server/apiResponse';
import { deleteAuthCookie } from '@/lib/server/auth';
import { LOGIN_PATH } from '@/lib/shared/appPages';

// ログアウト処理
export function POST(request: NextRequest) {
  return withErrorHandling('ログアウトAPIエラー', async () => {
    // ログインページへリダイレクト（303：フォームの POST 後に GET で開き直させる）
    // ※移動先はリクエストの URL から作る（環境変数に依存しない）
    const response = NextResponse.redirect(new URL(LOGIN_PATH, request.url), 303);
    deleteAuthCookie(response);

    return response;
  });
}
