// 画面の一覧（ページを追加・変更するときはここだけを直す）
// ・proxy.ts：APP_PAGES はログイン必須、GUEST_PAGES はログイン済みなら移動させる
// ・SideMenu：APP_PAGES の順にメニューを表示する（アイコンは SideMenu 側で href ごとに指定）

// ログイン後の画面（サイドメニューに表示する。下の階層（/account/edit など）もログイン必須）
export const APP_PAGES = [
  { name: 'カレンダー', href: '/calendar' },
  { name: 'カテゴリ管理', href: '/categories' },
  { name: 'マイページ', href: '/account' },
] as const;

export type AppPageHref = (typeof APP_PAGES)[number]['href'];

// ログイン前の画面（ログイン済みならログイン後の画面へ移動させる）
export const LOGIN_PATH = '/login';
export const GUEST_PAGES: string[] = [LOGIN_PATH, '/register'];

// ログイン・会員登録のあとに表示する画面
export const AFTER_LOGIN_PATH: AppPageHref = '/calendar';

// pathname がその画面か、その下の階層か
export function isPageOrChild(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

// ログインが必要な画面か
export function isAppPage(pathname: string) {
  return APP_PAGES.some((page) => isPageOrChild(pathname, page.href));
}

// ログインページの URL のクエリ
// ・redirect：ログイン後に戻る画面
// ・expired：ログインの有効期限が切れたので移動してきたか（'1' のとき）
export function getLoginUrl(redirectPath?: string, expired = false) {
  const params = new URLSearchParams();
  if (redirectPath) params.set('redirect', redirectPath);
  if (expired) params.set('expired', '1');
  const query = params.toString();
  return query ? `${LOGIN_PATH}?${query}` : LOGIN_PATH;
}

// ログイン後に戻る画面を決める（URL の redirect の値をそのまま使わず、アプリ内のログイン後の画面だけ許可する）
// ※「//example.com」のような外部サイトへの移動に悪用されないようにする
export function getSafeRedirectPath(value: unknown): string {
  if (
    typeof value === 'string' &&
    value.startsWith('/') &&
    !value.startsWith('//') &&
    isAppPage(value)
  ) {
    return value;
  }
  return AFTER_LOGIN_PATH;
}
