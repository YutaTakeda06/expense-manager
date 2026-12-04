'use client';

import { useState } from 'react';
import { getErrorMessage } from '@/lib/client/apiClient';

type RunOptions = {
  // 失敗したときに、メッセージの表示に加えて行う処理（404 なら一覧から取り除く など）
  onError?: (error: unknown) => void;
};

// API の呼び出しなど、時間のかかる処理を実行するための共通フック
// ・実行中は isSubmitting が true になる（ボタンを押せなくして二重送信を防ぐ）
// ・失敗したときのメッセージは errorMessage に入る（FormError で表示する）
// ・入力チェックのエラーも setErrorMessage で同じ場所に表示できる
export function useAsyncAction() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // action を実行し、成功したら true、失敗したら false を返す
  const run = async (action: () => Promise<void>, options: RunOptions = {}): Promise<boolean> => {
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      await action();
      return true;
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      options.onError?.(error);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  // 表示中のエラーを消す（フォームを開き直したときなど）
  const clearError = () => setErrorMessage('');

  return { isSubmitting, errorMessage, setErrorMessage, clearError, run };
}
