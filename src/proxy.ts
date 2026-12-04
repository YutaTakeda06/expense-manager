import { NextResponse, type NextRequest } from 'next/server';
import { verifyToken } from '@/lib/server/jwt';
import { AUTH_TOKEN } from '@/lib/server/auth';
import {
  AFTER_LOGIN_PATH,
  GUEST_PAGES,
  getLoginUrl,
  isAppPage,
  LOGIN_PATH,
} from '@/lib/shared/appPages';

// リクエスト受信時に実行されるプロキシ（Next.js 16 で middleware から改名）
// ※対象の画面は lib/shared/appPages.ts で定義している
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // トップページ（/）は無いため、ログイン済みならログイン後の画面へ、未ログインならログインページへ
  if (pathname === '/') {
    const path = (await isLoggedIn(request)) ? AFTER_LOGIN_PATH : LOGIN_PATH;
    return NextResponse.redirect(new URL(path, request.url));
  }

  // ログイン済みでログインページ・会員登録ページを開いた場合は、ログイン後の画面へスキップ
  if (GUEST_PAGES.includes(pathname)) {
    if (await isLoggedIn(request)) {
      return NextResponse.redirect(new URL(AFTER_LOGIN_PATH, request.url));
    }
    return NextResponse.next();
  }

  // ログインが必要な画面で、未ログイン・トークンが無効ならログインページへ
  // （ログイン後に元の画面へ戻れるよう redirect を付ける。トークンがあったのに無効なら有効期限切れとして知らせる）
  if (isAppPage(pathname) && !(await isLoggedIn(request))) {
    const hadToken = request.cookies.has(AUTH_TOKEN);
    return NextResponse.redirect(new URL(getLoginUrl(pathname, hadToken), request.url));
  }

  return NextResponse.next();
}

// クッキーに有効なトークンがあるか
async function isLoggedIn(request: NextRequest) {
  const token = request.cookies.get(AUTH_TOKEN)?.value;
  return token !== undefined && (await verifyToken(token)) !== null;
}
