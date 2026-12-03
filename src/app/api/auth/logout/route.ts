import { NextResponse } from 'next/server';
import { deleteAuthCookie } from '@/lib/auth';

// ログアウト処理
export async function POST() {
  try {
    // ログインページへリダイレクト（303：フォームの POST 後に GET で開き直させる）
    const response = NextResponse.redirect(new URL('/login', process.env.BASE_URL), 303);

    deleteAuthCookie(response);

    return response;
  } catch (error) {
    console.error('ログアウトAPIエラー：', error);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}
