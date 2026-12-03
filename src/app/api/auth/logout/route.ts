import { NextResponse } from 'next/server';
import { withErrorHandling } from '@/lib/server/apiResponse';
import { deleteAuthCookie } from '@/lib/server/auth';

// ログアウト処理
export function POST() {
  return withErrorHandling('ログアウトAPIエラー', async () => {
    // ログインページへリダイレクト（303：フォームの POST 後に GET で開き直させる）
    const response = NextResponse.redirect(new URL('/login', process.env.BASE_URL), 303);
    deleteAuthCookie(response);

    return response;
  });
}
