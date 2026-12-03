'use client';

import { useEffect, useState } from 'react';
import { isAbortError } from '@/lib/client/apiClient';

// 指定した年の祝日を取得する（キー：YYYY-MM-DD、値：祝日名）
// 年が変わったときだけ取得し直す
export function useHolidays(year: number) {
  const [holidays, setHolidays] = useState<Record<string, string>>({});

  useEffect(() => {
    const controller = new AbortController();

    const fetchHolidays = async () => {
      try {
        const response = await fetch(`https://holidays-jp.github.io/api/v1/${year}/date.json`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('祝日データの取得に失敗しました。');
        }

        const data: Record<string, string> = await response.json();

        setHolidays(data);
      } catch (error) {
        if (isAbortError(error)) {
          return;
        }

        console.error('祝日データの取得に失敗しました。', error);
      }
    };

    fetchHolidays();

    return () => {
      controller.abort();
    };
  }, [year]);

  return holidays;
}
