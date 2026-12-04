'use client';

import { useEffect, useState } from 'react';
import { apiRequest, getErrorMessage, isAbortError } from '@/lib/client/apiClient';

// 取得結果（どの取得に対する結果かを key で区別する）
type FetchResult = { key: string; error: string | null };

// 画面を開いたときに、API（/api/...）から一覧データを1種類取得する共通フック
// ・path：取得する API のパス（配列を返す API）。変わると取得し直す（月の切り替えなど）
// ・convert：API から受け取った一覧を画面で使う形に変換する関数
//   ※毎回取得し直さないよう、コンポーネントの外で定義した関数を渡す
// ・initialData：取得が終わるまでの値
// 返す値
// ・isLoading：まだ一度もデータを表示できていない（最初の読み込み中）
// ・isFetching：取得中（取得し直している間は、前のデータを表示したまま）
// ・loadError：最新の取得に失敗したときのメッセージ
export function useApiData<Row, T>(path: string, convert: (rows: Row[]) => T, initialData: T) {
  const [data, setData] = useState<T>(initialData);
  const [hasData, setHasData] = useState(false);
  const [result, setResult] = useState<FetchResult | null>(null);
  // 再読み込みのたびに増やす（useEffect をもう一度実行するため）
  const [reloadCount, setReloadCount] = useState(0);

  // 今回の取得を表す値（path か reloadCount が変わると、取得中の扱いになる）
  const fetchKey = `${path}#${reloadCount}`;

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const rows = await apiRequest<unknown>(path, { signal: controller.signal });
        if (!Array.isArray(rows)) {
          throw new Error('受け取ったデータの形式が正しくありません。');
        }

        setData(convert(rows));
        setHasData(true);
        setResult({ key: fetchKey, error: null });
      } catch (error) {
        // 別の取得に切り替わって中断した場合は何もしない
        if (isAbortError(error)) {
          return;
        }

        console.error(`${path} の取得に失敗しました。`, error);
        setResult({ key: fetchKey, error: getErrorMessage(error) });
      }
    };

    fetchData();

    return () => {
      controller.abort();
    };
  }, [path, convert, fetchKey]);

  const isFetching = result?.key !== fetchKey;
  const loadError = isFetching ? null : (result?.error ?? null);

  // もう一度 API から取得する（読み込みに失敗したときの「再読み込み」ボタン用）
  const reload = () => setReloadCount((count) => count + 1);

  return {
    data,
    setData, // 追加・更新・削除のあとに画面の表示を更新するために使う
    isLoading: !hasData && isFetching,
    isFetching,
    loadError,
    reload,
  };
}
