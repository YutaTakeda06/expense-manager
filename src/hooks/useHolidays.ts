'use client';

import { useEffect, useState } from 'react';
import { isAbortError } from '@/lib/client/apiClient';

// 祝日（キー：YYYY-MM-DD、値：祝日名）
type Holidays = Record<string, string>;

// 取得済みの祝日（年ごと）
// ※祝日は変わらないため、一度取得した年は画面を移っても取り直さない（ページを再読み込みするまで残る）
const holidayCache = new Map<number, Holidays>();

// 祝日がない場合の値（毎回新しいオブジェクトを作らないよう共通にする）
const NO_HOLIDAYS: Holidays = {};

// 指定した年の祝日を取得する
// ・取得済みの年は通信せずに返す（前の年と行き来しても取り直さない）
// ・外部の API のため、取得できなくてもカレンダーは使えるようにし、hasError で知らせるだけにする
export function useHolidays(year: number) {
  // 取得したデータは holidayCache に入れ、この state を変えて再描画する
  const [, setLoadedCount] = useState(0);
  // 取得に失敗した年
  const [errorYears, setErrorYears] = useState<number[]>([]);

  const isCached = holidayCache.has(year);

  useEffect(() => {
    if (isCached) return;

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

        holidayCache.set(year, data as Holidays);
        setLoadedCount((count) => count + 1);
        setErrorYears((prev) => prev.filter((errorYear) => errorYear !== year));
      } catch (error) {
        if (isAbortError(error)) {
          return;
        }

        console.error('祝日データの取得に失敗しました。', error);
        setErrorYears((prev) => (prev.includes(year) ? prev : [...prev, year]));
      }
    };

    fetchHolidays();

    return () => {
      controller.abort();
    };
  }, [year, isCached]);

  return {
    holidays: holidayCache.get(year) ?? NO_HOLIDAYS,
    hasError: !isCached && errorYears.includes(year),
  };
}
