'use client'; // クライアント（ブラウザ）側で動作

import React from 'react';
import {
  fieldStyle,
  formCardStyle,
  inputStyle,
  labelStyle,
  primaryButtonStyle,
} from '@/lib/formStyles';

// ユーザーフォームコンポーネントに渡すデータ（props）の型定義
interface UserFormProps {
  // フォーム送信時に実行されるイベントハンドラ
  onSubmit: (e: React.SubmitEvent<HTMLFormElement>) => void;
  // 入力項目に設定する初期値
  initialValues?: {
    name: string;
    email: string;
  };
  submitLabel: string; // フォーム送信ボタンの表示名
  withPassword?: boolean; // パスワード入力欄を含めるかどうか
}

// ユーザーフォームの共通コンポーネント
export default function UserForm({
  onSubmit,
  initialValues = { name: '', email: '' },
  submitLabel,
  withPassword = false,
}: UserFormProps) {
  return (
    <form onSubmit={onSubmit} className={formCardStyle}>
      <div className={fieldStyle}>
        <label className={labelStyle} htmlFor="name">
          氏名
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          defaultValue={initialValues.name}
          className={inputStyle}
        />
      </div>

      <div className={fieldStyle}>
        <label className={labelStyle} htmlFor="email">
          メールアドレス
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          defaultValue={initialValues.email}
          className={inputStyle}
        />
      </div>

      {withPassword && (
        <>
          <div className={fieldStyle}>
            <label className={labelStyle} htmlFor="password">
              パスワード
            </label>
            <input type="password" id="password" name="password" required className={inputStyle} />
          </div>

          <div className={fieldStyle}>
            <label className={labelStyle} htmlFor="confirmPassword">
              パスワード（確認用）
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              required
              className={inputStyle}
            />
          </div>
        </>
      )}

      <button type="submit" className={`w-full mt-2 ${primaryButtonStyle}`}>
        {submitLabel}
      </button>
    </form>
  );
}
