'use client';

import { useEffect, useState } from 'react';
import { isAbortError } from '@/lib/client/apiClient';

// 指定した年の祝日を取得する（holidays のキー：YYYY-MM-DD、値：祝日名）
// 年が変わったときだけ取得し直す
// ※外部の API のため、取得できなくてもカレンダーは使えるようにし、hasError で知らせるだけにする
export function useHolidays(year: number) {
  const [holidays, setHolidays] = useState<Record<string, string>>({});
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchHolidays = async () => {
      try {
        const response = await fetch(`https://holidays-jp.github.io/api/v1/${year}/date.json`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`祝日データの取得に失敗しました（ステータス：${response.status}）。`);
        }

        const data: unknown = await response.json();
        if (typeof data !== 'object' || data === null || Array.isArray(data)) {
          throw new Error('祝日データの形式が正しくありません。');
        }

        setHolidays(data as Record<string, string>);
        setHasError(false);
      } catch (error) {
        if (isAbortError(error)) {
          return;
        }

        console.error('祝日データの取得に失敗しました。', error);
        setHolidays({});
        setHasError(true);
      }
    };

    fetchHolidays();

    return () => {
      controller.abort();
    };
  }, [year]);

  return { holidays, hasError };
}
