import React from 'react';
import { Lock, Mail, User } from 'lucide-react';
import FormError from '@/components/common/FormError';
import SubmitButton from '@/components/common/SubmitButton';
import PasswordField from '@/components/common/PasswordField';
import TextField from '@/components/common/TextField';
import { PASSWORD_MIN_LENGTH } from '@/lib/shared/validationRules';

// ユーザーフォームコンポーネントに渡すデータ（props）の型定義
interface UserFormProps {
  // フォーム送信時に実行されるイベントハンドラ
  onSubmit: (e: React.SubmitEvent<HTMLFormElement>) => void;
  // 入力項目に設定する初期値
  initialValues?: {
    name: string;
    email: string;
  };
  errorMessage: string; // フォームの上に表示するエラーメッセージ
  submitLabel: string; // フォーム送信ボタンの表示名
  isSubmitting: boolean; // 送信中か（送信ボタンを押せなくする）
  withPassword?: boolean; // パスワード入力欄を含めるかどうか
}

// ユーザーフォームの共通コンポーネント（会員登録・会員情報の編集）
export default function UserForm({
  onSubmit,
  initialValues = { name: '', email: '' },
  errorMessage,
  submitLabel,
  isSubmitting,
  withPassword = false,
}: UserFormProps) {
  return (
    <form onSubmit={onSubmit}>
      <FormError message={errorMessage} />

      <TextField
        label="氏名"
        name="name"
        icon={User}
        type="text"
        required
        autoComplete="name"
        placeholder="山田 太郎"
        defaultValue={initialValues.name}
      />
      <TextField
        label="メールアドレス"
        name="email"
        icon={Mail}
        type="email"
        required
        autoComplete="email"
        placeholder="example@mail.com"
        defaultValue={initialValues.email}
      />

      {withPassword && (
        <>
          <PasswordField
            label="パスワード"
            name="password"
            icon={Lock}
            required
            minLength={PASSWORD_MIN_LENGTH}
            autoComplete="new-password"
            placeholder={`${PASSWORD_MIN_LENGTH}文字以上`}
          />
          <PasswordField
            label="パスワード（確認用）"
            name="confirmPassword"
            icon={Lock}
            required
            minLength={PASSWORD_MIN_LENGTH}
            autoComplete="new-password"
            placeholder="もう一度入力してください"
          />
        </>
      )}

      <SubmitButton label={submitLabel} isSubmitting={isSubmitting} />
    </form>
  );
}
