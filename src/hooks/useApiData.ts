'use client';

import { useEffect, useState } from 'react';
import { apiRequest, getErrorMessage, isAbortError } from '@/lib/client/apiClient';

// 画面を開いたときに、API（/api/...）から一覧データを1種類取得する共通フック
// ・path：取得する API のパス（配列を返す API）
// ・convert：API から受け取った一覧を画面で使う形に変換する関数
//   ※毎回取得し直さないよう、コンポーネントの外で定義した関数を渡す
// ・initialData：取得が終わるまでの値
export function useApiData<Row, T>(path: string, convert: (rows: Row[]) => T, initialData: T) {
  const [data, setData] = useState<T>(initialData);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  // 再読み込みのたびに増やす（useEffect をもう一度実行するため）
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const rows = await apiRequest<unknown>(path, { signal: controller.signal });
        if (!Array.isArray(rows)) {
          throw new Error('受け取ったデータの形式が正しくありません。');
        }

        setData(convert(rows));
        setIsLoading(false);
      } catch (error) {
        // 画面を閉じて中断した場合は何もしない
        if (isAbortError(error)) {
          return;
        }

        console.error(`${path} の取得に失敗しました。`, error);
        setLoadError(getErrorMessage(error));
        setIsLoading(false);
      }
    };

    fetchData();

    return () => {
      controller.abort();
    };
  }, [path, convert, reloadCount]);

  // もう一度 API から取得する（読み込みに失敗したときの「再読み込み」ボタン用）
  const reload = () => {
    setIsLoading(true);
    setLoadError(null);
    setReloadCount((count) => count + 1);
  };

  // setData は追加・更新・削除のあとに画面の表示を更新するために使う
  return { data, setData, isLoading, loadError, reload };
}
