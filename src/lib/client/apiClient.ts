import 'client-only';
import { getLoginUrl } from '@/lib/shared/appPages';
import { SERVER_ERROR_MESSAGE, UNAUTHORIZED_CODE } from '@/lib/shared/apiErrors';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown; // JSON にして送るデータ
  signal?: AbortSignal; // 画面を閉じたときなどに通信を中断するため
};

// API の呼び出しに失敗したときのエラー
// ・status：HTTP のステータス（通信できなかった場合は null）
// ・code：API が付けたエラーの種類（ログイン切れなど。無ければ undefined）
export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
    readonly code?: string,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

// 通信できなかったときのメッセージ
const NETWORK_ERROR_MESSAGE =
  '通信エラーが発生しました。インターネット接続を確認して、もう一度お試しください。';

// API がメッセージを返さなかったときの、ステータスごとのメッセージ
function getDefaultMessage(status: number) {
  if (status === 404) return '対象のデータが見つかりません。画面を再読み込みしてください。';
  if (status >= 500) return SERVER_ERROR_MESSAGE;
  return `処理に失敗しました（エラーコード：${status}）。`;
}

// 自分のサイトの API（/api/...）にリクエストを送る
// ・失敗したら ApiRequestError を投げる（メッセージは API が返したもの。無ければステータスごとの文言）
// ・ログインの有効期限が切れていたら、ログインページへ移動する（ログイン後は今の画面に戻る）
// ※ブラウザで動くため、URL は同じサイトの /api/... を指定する
export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, signal }: RequestOptions = {},
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: 'no-store', // 常に最新のデータを取得する
      signal,
    });
  } catch (error) {
    // 中断された場合はそのまま投げる（呼び出し側で無視する）
    if (isAbortError(error)) throw error;
    throw new ApiRequestError(NETWORK_ERROR_MESSAGE, null);
  }

  // 本文が JSON でない場合（想定外のエラーページなど）は null として扱う
  const data: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const { message, code } = (data ?? {}) as { message?: unknown; code?: unknown };
    const error = new ApiRequestError(
      typeof message === 'string' ? message : getDefaultMessage(res.status),
      res.status,
      typeof code === 'string' ? code : undefined,
    );

    if (isUnauthorizedError(error)) {
      window.location.assign(getLoginUrl(window.location.pathname, true));
    }
    throw error;
  }

  return data as T;
}

// 通信を中断したときのエラーかどうか
export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

// 対象のデータが無かった（404）エラーかどうか（別の画面で削除済みだった場合など）
export function isNotFoundError(error: unknown): boolean {
  return error instanceof ApiRequestError && error.status === 404;
}

// ログインしていない・ログインの有効期限が切れたエラーかどうか
export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiRequestError && error.code === UNAUTHORIZED_CODE;
}

// 画面に表示するエラーメッセージを取り出す
export function getErrorMessage(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : '処理に失敗しました。もう一度お試しください。';
}
