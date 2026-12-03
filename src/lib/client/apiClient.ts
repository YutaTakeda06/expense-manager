import 'client-only';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown; // JSON にして送るデータ
  signal?: AbortSignal; // 画面を閉じたときなどに通信を中断するため
};

// 自分のサイトの API（/api/...）にリクエストを送る
// 失敗したら API のエラーメッセージ（通信できなければ「通信エラー」）で例外を投げる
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
    throw new Error('通信エラーが発生しました。');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message ?? '処理に失敗しました。');
  }

  return data as T;
}

// 通信を中断したときのエラーかどうか
export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

// 画面に表示するエラーメッセージを取り出す
export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : '処理に失敗しました。';
}
