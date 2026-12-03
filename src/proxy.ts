import { type NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/server/jwt';
import { AUTH_TOKEN } from '@/lib/server/auth';

// ログインが必要なページリスト
const authPages = [
  '/calendar', // カレンダーページ
  '/categories', // 支出カテゴリ登録ページ
];

// ログイン済みなら表示しないページリスト
const guestOnlyPages = [
  '/login', // ログインページ
  '/register', // 会員登録ページ
];

// ログイン済みのユーザーを移動させる先
const AFTER_LOGIN_PATH = '/calendar';

// リクエスト受信時に実行されるプロキシ（Next.js 16 で middleware から改名）
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // トップページ（/）は無いため、ログイン済みならログイン後の画面へ、未ログインならログインページへ
  if (pathname === '/') {
    const token = request.cookies.get(AUTH_TOKEN)?.value;
    const isLoggedIn = token !== undefined && (await verifyToken(token)) !== null;
    return NextResponse.redirect(new URL(isLoggedIn ? AFTER_LOGIN_PATH : '/login', request.url));
  }

  // ログイン済みでログインページを開いた場合は、ログイン後の画面へスキップ
  if (guestOnlyPages.includes(pathname)) {
    const token = request.cookies.get(AUTH_TOKEN)?.value;
    if (token && (await verifyToken(token))) {
      return NextResponse.redirect(new URL(AFTER_LOGIN_PATH, request.url));
    }
    // 未ログイン・トークンが無効ならそのままログインページを表示
    return NextResponse.next();
  }

  // 現在のURLパスが、保護ページのいずれかに該当するかチェック
  const isProtected = [...authPages].some((path) => pathname.startsWith(path));

  // 保護ページでなければリクエストを許可
  if (!isProtected) return NextResponse.next();

  // クッキーからトークン取得
  const token = request.cookies.get(AUTH_TOKEN)?.value;
  if (!token) {
    // トークンがなければログインページへ
    return redirectToLogin(request);
  }

  // ユーザー情報を取得してトークン検証
  const user = await verifyToken(token);
  if (!user) {
    // 検証NGならログインページへ
    return redirectToLogin(request);
  }

  // すべてのチェックを通過：リクエストを許可
  return NextResponse.next();
}

// ログインページへリダイレクト
function redirectToLogin(request: NextRequest) {
  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('redirect', request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}
