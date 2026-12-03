import { NextResponse } from 'next/server';

// JWTのクッキー名
const JWT_COOKIE = 'authToken';

// ログアウト処理
export async function POST() {
  try {
    // ログインページへリダイレクト（303：フォームの POST 後に GET で開き直させる）
    const response = NextResponse.redirect(
      new URL('/login', process.env.BASE_URL),
      303
    );

    // クッキーを削除
    response.cookies.delete({
      name: JWT_COOKIE,
      path: '/', // ログイン時に設定したパスと一致させる
    });

    return response;
  } catch (error) {
    console.error('ログアウトAPIエラー：', error);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}